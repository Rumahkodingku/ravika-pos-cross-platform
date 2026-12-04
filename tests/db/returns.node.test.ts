import { describe, expect, it } from '@jest/globals';

import { createProduct } from '@/features/catalog/services/product.service';
import type { ProductInput } from '@/features/catalog/services/product.service';
import { checkout } from '@/features/sales/services/checkout.service';
import { createReturn } from '@/features/sales/services/return.service';
import { getSaleReceipt } from '@/features/sales/services/receipt.service';
import { getTransactionDetail } from '@/features/sales/services/transaction-query.service';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';
import { createTestDeps } from '../helpers/test-deps';

const baseProduct: ProductInput = {
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  sellPrice: 15_000,
  costPrice: 10_000,
  unit: 'kg',
  trackStock: true,
  stockMilli: 10_000,
  minStockMilli: 2_000,
  isFavorite: false,
  isActive: true,
};

function setup(product: Partial<ProductInput> = {}) {
  const { sqlite, db } = createTestDb();
  const appDb = db as unknown as AppDatabase;
  const deps = createTestDeps(appDb);
  const created = createProduct(deps, { ...baseProduct, ...product });
  if (!created.ok) throw created.error;
  sqlite
    .prepare(
      `INSERT INTO business_profile (id, name, business_type, address, phone, receipt_footer, created_at, updated_at)
       VALUES (1, 'Toko Uji', 'retail', NULL, NULL, 'Terima kasih', '2026-12-03T00:00:00.000Z', '2026-12-03T00:00:00.000Z')`,
    )
    .run();
  return { sqlite, appDb, deps, productId: created.value.id };
}

function sell(deps: ReturnType<typeof createTestDeps>, productId: string, qtyMilli = 3_000) {
  const result = checkout(deps, {
    lines: [
      {
        productId,
        name: 'Gula Pasir',
        sku: 'GULA-1',
        unit: 'kg',
        unitPrice: 15_000,
        qtyMilli,
        trackStock: true,
        stockAtAddMilli: 10_000,
      },
    ],
    discount: { type: 'nominal', value: 3_000 },
    payment: { method: 'cash', cashReceived: 50_000 },
  });
  if (!result.ok) throw result.error;
  return result.value;
}

function itemId(sqlite: ReturnType<typeof setup>['sqlite'], transactionId: string): string {
  const row = sqlite
    .prepare('SELECT id FROM transaction_items WHERE transaction_id = ?')
    .get(transactionId) as { id: string };
  return row.id;
}

describe('return service', () => {
  it('creates a partial return after discount and restores stock', () => {
    const { sqlite, appDb, deps, productId } = setup();
    const sale = sell(deps, productId);
    const transactionItemId = itemId(sqlite, sale.transactionId);

    const result = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 1_000 }],
      reason: '  Rusak  ',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.number).toBe('RET-20261203-0001');
    expect(result.value.totalRefund).toBe(14_000);

    const ret = sqlite.prepare('SELECT * FROM returns WHERE id = ?').get(result.value.returnId) as Record<string, unknown>;
    expect(ret).toMatchObject({
      number: 'RET-20261203-0001',
      transaction_id: sale.transactionId,
      refund_method: 'cash',
      total_refund: 14_000,
      total_cost_refund: 10_000,
      reason: 'Rusak',
      note: null,
    });

    const item = sqlite
      .prepare('SELECT returned_qty_milli, refunded_amount, refunded_cost FROM transaction_items WHERE id = ?')
      .get(transactionItemId) as Record<string, number>;
    expect(item).toEqual({
      returned_qty_milli: 1_000,
      refunded_amount: 14_000,
      refunded_cost: 10_000,
    });

    const stock = sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(productId) as { stock_milli: number };
    expect(stock.stock_milli).toBe(8_000);

    const movement = sqlite
      .prepare('SELECT * FROM stock_movements WHERE type = ?')
      .get('return') as Record<string, unknown>;
    expect(movement).toMatchObject({
      product_id: productId,
      qty_change_milli: 1_000,
      stock_before_milli: 7_000,
      stock_after_milli: 8_000,
      reference_type: 'return',
      reference_id: result.value.returnId,
    });

    const detail = getTransactionDetail(appDb, sale.transactionId);
    expect(detail.ok).toBe(true);
    if (detail.ok) expect(detail.value.status).toBe('partially_returned');

    const receipt = getSaleReceipt(appDb, sale.transactionId);
    expect(receipt.ok).toBe(true);
    if (receipt.ok) expect(receipt.value.transaction.returns).toHaveLength(1);
  });

  it('fully returns an item, updates status, and blocks another return', () => {
    const { sqlite, deps, productId } = setup();
    const sale = sell(deps, productId, 2_000);
    const transactionItemId = itemId(sqlite, sale.transactionId);

    const first = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 2_000 }],
      reason: null,
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.value.totalRefund).toBe(27_000);

    const transaction = sqlite
      .prepare('SELECT status FROM transactions WHERE id = ?')
      .get(sale.transactionId) as { status: string };
    expect(transaction.status).toBe('fully_returned');

    const second = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 1_000 }],
      reason: null,
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.code).toBe('RETURN_ALREADY_COMPLETE');
  });

  it('consumes the exact remainder across repeated returns', () => {
    const { sqlite, deps, productId } = setup();
    const sale = sell(deps, productId, 3_000);
    const transactionItemId = itemId(sqlite, sale.transactionId);

    const first = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 1_000 }],
      reason: null,
    });
    const second = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 2_000 }],
      reason: null,
    });
    expect(first.ok && first.value.totalRefund).toBe(14_000);
    expect(second.ok && second.value.totalRefund).toBe(28_000);

    const total = sqlite
      .prepare('SELECT SUM(total_refund) AS total FROM returns WHERE transaction_id = ?')
      .get(sale.transactionId) as { total: number };
    expect(total.total).toBe(42_000);
  });

  it('rolls back every write when return item insertion fails', () => {
    const { sqlite, deps, productId } = setup();
    const sale = sell(deps, productId);
    const transactionItemId = itemId(sqlite, sale.transactionId);
    sqlite.exec(
      "CREATE TRIGGER fail_return_items BEFORE INSERT ON return_items BEGIN SELECT RAISE(ABORT, 'boom'); END;",
    );

    expect(() =>
      createReturn(deps, {
        transactionId: sale.transactionId,
        items: [{ transactionItemId, qtyMilli: 1_000 }],
        reason: null,
      }),
    ).toThrow();

    const returnsCount = sqlite.prepare('SELECT COUNT(*) AS count FROM returns').get() as {
      count: number;
    };
    const item = sqlite
      .prepare('SELECT returned_qty_milli, refunded_amount, refunded_cost FROM transaction_items WHERE id = ?')
      .get(transactionItemId) as Record<string, number>;
    const stock = sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(productId) as { stock_milli: number };
    const status = sqlite
      .prepare('SELECT status FROM transactions WHERE id = ?')
      .get(sale.transactionId) as { status: string };

    expect(returnsCount.count).toBe(0);
    expect(item).toEqual({ returned_qty_milli: 0, refunded_amount: 0, refunded_cost: 0 });
    expect(stock.stock_milli).toBe(7_000);
    expect(status.status).toBe('paid');
  });

  it('rejects qty above remaining', () => {
    const { sqlite, deps, productId } = setup();
    const sale = sell(deps, productId);
    const transactionItemId = itemId(sqlite, sale.transactionId);

    const result = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 4_000 }],
      reason: null,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('RETURN_QTY_EXCEEDED');
  });

  it('allows returns for inactive products and skips untracked stock', () => {
    const inactive = setup();
    const sale = sell(inactive.deps, inactive.productId, 1_000);
    inactive.sqlite.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(inactive.productId);
    const transactionItemId = itemId(inactive.sqlite, sale.transactionId);

    const result = createReturn(inactive.deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 1_000 }],
      reason: null,
    });
    expect(result.ok).toBe(true);

    const untracked = setup({ trackStock: false, stockMilli: 0 });
    const untrackedSale = checkout(untracked.deps, {
      lines: [
        {
          productId: untracked.productId,
          name: 'Gula Pasir',
          sku: 'GULA-1',
          unit: 'kg',
          unitPrice: 15_000,
          qtyMilli: 1_000,
          trackStock: false,
          stockAtAddMilli: 0,
        },
      ],
      discount: null,
      payment: { method: 'qris', cashReceived: null },
    });
    if (!untrackedSale.ok) throw untrackedSale.error;
    const untrackedItemId = itemId(untracked.sqlite, untrackedSale.value.transactionId);
    const returned = createReturn(untracked.deps, {
      transactionId: untrackedSale.value.transactionId,
      items: [{ transactionItemId: untrackedItemId, qtyMilli: 1_000 }],
      reason: null,
    });
    expect(returned.ok).toBe(true);

    const movements = untracked.sqlite
      .prepare('SELECT COUNT(*) AS count FROM stock_movements WHERE type = ?')
      .get('return') as { count: number };
    expect(movements.count).toBe(0);
  });
});
