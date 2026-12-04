import { describe, expect, it } from '@jest/globals';

import { createProduct } from '@/features/catalog/services/product.service';
import type { ProductInput } from '@/features/catalog/services/product.service';
import { checkout } from '@/features/sales/services/checkout.service';
import type { CheckoutInput } from '@/features/sales/services/checkout.service';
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
  return { sqlite, appDb, deps, productId: created.value.id };
}

function saleInput(productId: string, overrides: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    lines: [
      {
        productId,
        name: 'Gula Pasir',
        sku: 'GULA-1',
        unit: 'kg',
        unitPrice: 15_000,
        qtyMilli: 2_000,
        trackStock: true,
        stockAtAddMilli: 10_000,
      },
    ],
    discount: null,
    payment: { method: 'cash', cashReceived: 50_000 },
    ...overrides,
  };
}

describe('checkout service', () => {
  it('creates a transaction, items, stock movement, and number atomically', () => {
    const { sqlite, deps, productId } = setup();

    const result = checkout(deps, saleInput(productId));
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.number).toBe('TRX-20261203-0001');
    expect(result.value.total).toBe(30_000);
    expect(result.value.changeAmount).toBe(20_000);

    const transaction = sqlite
      .prepare('SELECT * FROM transactions WHERE id = ?')
      .get(result.value.transactionId) as Record<string, unknown>;
    expect(transaction).toMatchObject({
      number: 'TRX-20261203-0001',
      subtotal: 30_000,
      discount_amount: 0,
      total: 30_000,
      payment_method: 'cash',
      cash_received: 50_000,
      change_amount: 20_000,
      cost_total: 20_000,
      status: 'paid',
      item_count: 1,
    });

    const item = sqlite
      .prepare('SELECT * FROM transaction_items WHERE transaction_id = ?')
      .get(result.value.transactionId) as Record<string, unknown>;
    expect(item).toMatchObject({
      product_name: 'Gula Pasir',
      qty_milli: 2_000,
      unit_price: 15_000,
      line_subtotal: 30_000,
      line_total: 30_000,
      unit_cost: 10_000,
      line_cost: 20_000,
    });

    const product = sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(productId) as { stock_milli: number };
    expect(product.stock_milli).toBe(8_000);

    const movement = sqlite
      .prepare('SELECT * FROM stock_movements WHERE type = ?')
      .get('sale') as Record<string, unknown>;
    expect(movement).toMatchObject({
      product_id: productId,
      type: 'sale',
      qty_change_milli: -2_000,
      stock_before_milli: 10_000,
      stock_after_milli: 8_000,
      reference_type: 'transaction',
      reference_id: result.value.transactionId,
    });
  });

  it('allocates discount to items and stores the total after discount', () => {
    const { sqlite, deps, productId } = setup();

    const result = checkout(
      deps,
      saleInput(productId, { discount: { type: 'percent', value: 10 } }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.total).toBe(27_000);
    const item = sqlite
      .prepare('SELECT line_subtotal, discount_share, line_total FROM transaction_items')
      .get() as { line_subtotal: number; discount_share: number; line_total: number };
    expect(item).toEqual({ line_subtotal: 30_000, discount_share: 3_000, line_total: 27_000 });
  });

  it('allocates a one rupiah discount across two items exactly', () => {
    const { sqlite, deps, productId } = setup();
    const second = createProduct(deps, {
      ...baseProduct,
      name: 'Kopi Bubuk',
      sku: 'KOPI-1',
      sellPrice: 5_000,
    });
    if (!second.ok) throw second.error;

    const result = checkout(deps, {
      lines: [
        {
          productId,
          name: 'Gula Pasir',
          sku: 'GULA-1',
          unit: 'kg',
          unitPrice: 1_000,
          qtyMilli: 1_000,
          trackStock: true,
          stockAtAddMilli: 10_000,
        },
        {
          productId: second.value.id,
          name: 'Kopi Bubuk',
          sku: 'KOPI-1',
          unit: 'pcs',
          unitPrice: 2_000,
          qtyMilli: 1_000,
          trackStock: true,
          stockAtAddMilli: 10_000,
        },
      ],
      discount: { type: 'nominal', value: 1 },
      payment: { method: 'qris', cashReceived: null },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const rows = sqlite
      .prepare(
        'SELECT product_name, line_subtotal, discount_share, line_total FROM transaction_items ORDER BY rowid',
      )
      .all() as Array<{
      product_name: string;
      line_subtotal: number;
      discount_share: number;
      line_total: number;
    }>;
    expect(rows).toEqual([
      { product_name: 'Gula Pasir', line_subtotal: 1_000, discount_share: 0, line_total: 1_000 },
      { product_name: 'Kopi Bubuk', line_subtotal: 2_000, discount_share: 1, line_total: 1_999 },
    ]);
    expect(result.value.total).toBe(2_999);
  });

  it('increments the document sequence on the same day', () => {
    const { deps, productId } = setup();
    const first = checkout(deps, saleInput(productId));
    const second = checkout(deps, saleInput(productId));

    expect(first.ok && first.value.number).toBe('TRX-20261203-0001');
    expect(second.ok && second.value.number).toBe('TRX-20261203-0002');
  });

  it('resets the document sequence on a different day', () => {
    const { deps, productId } = setup();
    checkout(deps, saleInput(productId));

    const nextDay = { ...deps, clock: { now: () => new Date('2026-12-04T02:00:00.000Z') } };
    const result = checkout(nextDay, saleInput(productId));
    expect(result.ok && result.value.number).toBe('TRX-20261204-0001');
  });

  it('rolls back every write when item insertion fails', () => {
    const { sqlite, deps, productId } = setup();
    sqlite.exec(
      "CREATE TRIGGER fail_transaction_items BEFORE INSERT ON transaction_items BEGIN SELECT RAISE(ABORT, 'boom'); END;",
    );

    expect(() => checkout(deps, saleInput(productId))).toThrow();

    const transactions = sqlite.prepare('SELECT COUNT(*) AS count FROM transactions').get() as {
      count: number;
    };
    const stock = sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(productId) as { stock_milli: number };
    expect(transactions.count).toBe(0);
    expect(stock.stock_milli).toBe(10_000);
  });

  it('rejects an empty cart', () => {
    const { deps, productId } = setup();
    const result = checkout(deps, saleInput(productId, { lines: [] }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('CART_EMPTY');
  });

  it('rejects duplicate product lines without writing', () => {
    const { sqlite, deps, productId } = setup();
    const input = saleInput(productId);
    const result = checkout(deps, {
      ...input,
      lines: [input.lines[0]!, { ...input.lines[0]!, qtyMilli: 1_000 }],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('VALIDATION_FAILED');
    const count = sqlite.prepare('SELECT COUNT(*) AS count FROM transactions').get() as {
      count: number;
    };
    expect(count.count).toBe(0);
  });

  it('rejects a missing or inactive product', () => {
    const { deps, productId } = setup();

    const missing = checkout(deps, saleInput('missing'));
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.code).toBe('PRODUCT_NOT_FOUND');

    const deactivated = setup({ isActive: false });
    const inactive = checkout(deactivated.deps, saleInput(deactivated.productId));
    expect(inactive.ok).toBe(false);
    if (!inactive.ok) expect(inactive.error.code).toBe('PRODUCT_INACTIVE');
  });

  it('rejects insufficient cash and discount above subtotal', () => {
    const { deps, productId } = setup();

    const cash = checkout(
      deps,
      saleInput(productId, { payment: { method: 'cash', cashReceived: 20_000 } }),
    );
    expect(cash.ok).toBe(false);
    if (!cash.ok) expect(cash.error.code).toBe('CASH_INSUFFICIENT');

    const discount = checkout(
      deps,
      saleInput(productId, { payment: { method: 'qris', cashReceived: null }, discount: { type: 'nominal', value: 30_001 } }),
    );
    expect(discount.ok).toBe(false);
    if (!discount.ok) expect(discount.error.code).toBe('DISCOUNT_EXCEEDED');
  });

  it('allows negative stock and skips movements for untracked products', () => {
    const tracked = setup({ stockMilli: 1_000 });
    const negative = checkout(
      tracked.deps,
      saleInput(tracked.productId, {
        lines: [
          {
            productId: tracked.productId,
            name: 'Gula Pasir',
            sku: 'GULA-1',
            unit: 'kg',
            unitPrice: 15_000,
            qtyMilli: 2_000,
            trackStock: true,
            stockAtAddMilli: 1_000,
          },
        ],
      }),
    );
    expect(negative.ok).toBe(true);
    if (!negative.ok) return;

    const stock = tracked.sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(tracked.productId) as { stock_milli: number };
    expect(stock.stock_milli).toBe(-1_000);

    const untracked = setup({ trackStock: false, stockMilli: 0 });
    const sale = checkout(untracked.deps, saleInput(untracked.productId, {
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
    }));
    expect(sale.ok).toBe(true);
    const movements = untracked.sqlite
      .prepare('SELECT COUNT(*) AS count FROM stock_movements WHERE type = ?')
      .get('sale') as { count: number };
    expect(movements.count).toBe(0);
  });

  it('accepts a zero total and non-cash payment', () => {
    const { deps, productId } = setup({ sellPrice: 0 });

    const result = checkout(
      deps,
      saleInput(productId, {
        lines: [
          {
            productId,
            name: 'Gula Pasir',
            sku: 'GULA-1',
            unit: 'kg',
            unitPrice: 0,
            qtyMilli: 2_000,
            trackStock: true,
            stockAtAddMilli: 10_000,
          },
        ],
        payment: { method: 'transfer', cashReceived: null },
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.total).toBe(0);
    expect(result.value.changeAmount).toBe(0);
  });
});
