import { describe, expect, it } from '@jest/globals';

import { createProduct } from '@/features/catalog/services/product.service';
import type { ProductInput } from '@/features/catalog/services/product.service';
import { checkout } from '@/features/sales/services/checkout.service';
import { createReturn } from '@/features/sales/services/return.service';
import {
  getTransactionDetail,
  listTransactionRows,
} from '@/features/sales/services/transaction-query.service';
import { getReturnReceipt, getSaleReceipt } from '@/features/sales/services/receipt.service';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';
import { createTestDeps } from '../helpers/test-deps';

const product: ProductInput = {
  name: 'Kopi Bubuk',
  sku: 'KOPI-1',
  categoryId: null,
  sellPrice: 20_000,
  costPrice: 12_000,
  unit: 'pcs',
  trackStock: true,
  stockMilli: 20_000,
  minStockMilli: 2_000,
  isFavorite: false,
  isActive: true,
};

function setup(withProfile = true) {
  const { sqlite, db } = createTestDb();
  const appDb = db as unknown as AppDatabase;
  const deps = createTestDeps(appDb);
  const created = createProduct(deps, product);
  if (!created.ok) throw created.error;
  if (withProfile) {
    sqlite
      .prepare(
        `INSERT INTO business_profile (id, name, business_type, address, phone, receipt_footer, created_at, updated_at)
         VALUES (1, 'Toko Uji', 'retail', NULL, NULL, 'Terima kasih', '2026-12-03T00:00:00.000Z', '2026-12-03T00:00:00.000Z')`,
      )
      .run();
  }
  return { sqlite, appDb, deps, productId: created.value.id };
}

function sell(
  deps: ReturnType<typeof createTestDeps>,
  productId: string,
  method: 'cash' | 'qris' | 'transfer' = 'cash',
) {
  const result = checkout(deps, {
    lines: [
      {
        productId,
        name: 'Kopi Bubuk',
        sku: 'KOPI-1',
        unit: 'pcs',
        unitPrice: 20_000,
        qtyMilli: 1_000,
        trackStock: true,
        stockAtAddMilli: 20_000,
      },
    ],
    discount: null,
    payment:
      method === 'cash'
        ? { method, cashReceived: 20_000 }
        : { method, cashReceived: null },
  });
  if (!result.ok) throw result.error;
  return result.value;
}

describe('transaction query service', () => {
  it('lists transactions with filters, search, and keyset pagination', () => {
    const { appDb, deps, productId } = setup();
    const cash = sell(deps, productId, 'cash');
    const qris = sell(deps, productId, 'qris');
    const transfer = sell(deps, productId, 'transfer');

    const all = listTransactionRows(
      appDb,
      { search: '', datePreset: 'today', paymentMethod: 'all', status: 'all' },
      50,
      undefined,
      deps.clock,
    );
    expect(all).toHaveLength(3);
    expect(all.map((row) => row.id)).toEqual([transfer.transactionId, qris.transactionId, cash.transactionId]);

    const filtered = listTransactionRows(
      appDb,
      { search: '', datePreset: 'today', paymentMethod: 'qris', status: 'all' },
      50,
      undefined,
      deps.clock,
    );
    expect(filtered.map((row) => row.id)).toEqual([qris.transactionId]);

    const searched = listTransactionRows(
      appDb,
      { search: '0002', datePreset: 'all', paymentMethod: 'all', status: 'all' },
      50,
      undefined,
      deps.clock,
    );
    expect(searched.map((row) => row.id)).toEqual([qris.transactionId]);

    const page1 = listTransactionRows(
      appDb,
      { search: '', datePreset: 'all', paymentMethod: 'all', status: 'all' },
      2,
      undefined,
      deps.clock,
    );
    expect(page1).toHaveLength(2);
    const cursor = page1[page1.length - 1]!;
    const page2 = listTransactionRows(
      appDb,
      { search: '', datePreset: 'all', paymentMethod: 'all', status: 'all' },
      2,
      { createdAt: cursor.createdAt, id: cursor.id },
      deps.clock,
    );
    expect(page2).toHaveLength(1);
    expect(page2[0]!.id).toBe(cash.transactionId);
  });

  it('returns transaction detail and filters returned status', () => {
    const { sqlite, appDb, deps, productId } = setup();
    const sale = sell(deps, productId);
    const transactionItemId = (
      sqlite.prepare('SELECT id FROM transaction_items WHERE transaction_id = ?').get(sale.transactionId) as {
        id: string;
      }
    ).id;

    createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId, qtyMilli: 1_000 }],
      reason: null,
    });

    const detail = getTransactionDetail(appDb, sale.transactionId);
    expect(detail.ok).toBe(true);
    if (!detail.ok) return;
    expect(detail.value.items).toHaveLength(1);
    expect(detail.value.items[0]!.returnedQtyMilli).toBe(1_000);
    expect(detail.value.returns).toHaveLength(1);
    expect(detail.value.status).toBe('fully_returned');

    const filtered = listTransactionRows(
      appDb,
      { search: '', datePreset: 'today', paymentMethod: 'all', status: 'fully_returned' },
      50,
      undefined,
      deps.clock,
    );
    expect(filtered).toHaveLength(1);

    const receipt = getSaleReceipt(appDb, sale.transactionId);
    expect(receipt.ok).toBe(true);
    if (receipt.ok) {
      expect(receipt.value.profile.name).toBe('Toko Uji');
      expect(receipt.value.transaction.number).toBe(sale.number);
    }

    const returnReceipt = getReturnReceipt(appDb, detail.value.returns[0]!.id);
    expect(returnReceipt.ok).toBe(true);
    if (returnReceipt.ok) {
      expect(returnReceipt.value.return.transactionNumber).toBe(sale.number);
      expect(returnReceipt.value.return.items).toHaveLength(1);
    }
  });

  it('falls back to a receipt profile when the business profile is missing', () => {
    const { appDb, deps, productId } = setup(false);
    const sale = sell(deps, productId);

    const receipt = getSaleReceipt(appDb, sale.transactionId);
    expect(receipt.ok).toBe(true);
    if (receipt.ok) {
      expect(receipt.value.profile.name).toBe('RAVIKA POS');
      expect(receipt.value.profile.receiptFooter).toBe('Terima kasih');
    }
  });

  it('returns not found errors', () => {
    const { appDb } = setup();
    const detail = getTransactionDetail(appDb, 'missing');
    expect(detail.ok).toBe(false);
    if (!detail.ok) expect(detail.error.code).toBe('TRANSACTION_NOT_FOUND');

    const receipt = getReturnReceipt(appDb, 'missing');
    expect(receipt.ok).toBe(false);
    if (!receipt.ok) expect(receipt.error.code).toBe('RETURN_NOT_FOUND');
  });
});
