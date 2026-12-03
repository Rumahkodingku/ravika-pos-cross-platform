import { describe, expect, it } from '@jest/globals';

import {
  canDeleteProduct,
  createProduct,
  listProductRows,
  deleteProduct,
  setProductActive,
  updateProduct,
} from '@/features/catalog/services/product.service';
import type { ProductInput } from '@/features/catalog/services/product.service';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '@/features/catalog/services/category.service';
import { adjustStock } from '@/features/inventory/services/stock.service';
import { getStockSummary } from '@/features/inventory/services/stock-query.service';
import { getSetting } from '@/db/settings';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';
import { createTestDeps } from '../helpers/test-deps';

const baseProduct: ProductInput = {
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  sellPrice: 15000,
  costPrice: 10000,
  unit: 'pcs',
  trackStock: true,
  stockMilli: 10000,
  minStockMilli: 2000,
  isFavorite: false,
  isActive: true,
};

function setup() {
  const { sqlite, db } = createTestDb();
  const appDb = db as unknown as AppDatabase;
  const deps = createTestDeps(appDb);
  return { sqlite, appDb, deps };
}

describe('product service', () => {
  it('creates a product with an initial stock movement', () => {
    const { sqlite, deps } = setup();

    const result = createProduct(deps, baseProduct);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const product = sqlite
      .prepare('SELECT name, stock_milli, is_active FROM products WHERE id = ?')
      .get(result.value.id) as { name: string; stock_milli: number; is_active: number };
    expect(product).toEqual({ name: 'Gula Pasir', stock_milli: 10000, is_active: 1 });

    const movement = sqlite
      .prepare(
        "SELECT type, qty_change_milli, stock_before_milli, stock_after_milli, reason FROM stock_movements WHERE product_id = ?",
      )
      .get(result.value.id) as {
      type: string;
      qty_change_milli: number;
      stock_before_milli: number;
      stock_after_milli: number;
      reason: string;
    };
    expect(movement).toEqual({
      type: 'initial',
      qty_change_milli: 10000,
      stock_before_milli: 0,
      stock_after_milli: 10000,
      reason: 'Stok awal',
    });
  });

  it('does not create an initial movement for untracked products', () => {
    const { sqlite, deps } = setup();

    const result = createProduct(deps, { ...baseProduct, trackStock: false, stockMilli: 5000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const count = sqlite
      .prepare('SELECT COUNT(*) AS count FROM stock_movements WHERE product_id = ?')
      .get(result.value.id) as { count: number };
    expect(count.count).toBe(0);
  });

  it('rejects duplicate SKU case-insensitively', () => {
    const { deps } = setup();
    createProduct(deps, baseProduct);

    const result = createProduct(deps, { ...baseProduct, name: 'Gula Lain', sku: 'gula-1' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('SKU_DUPLICATE');
  });

  it('trims SKU and keeps case', () => {
    const { sqlite, deps } = setup();
    const result = createProduct(deps, { ...baseProduct, sku: '  AbC-9  ' });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const row = sqlite.prepare('SELECT sku FROM products WHERE id = ?').get(result.value.id) as {
      sku: string;
    };
    expect(row.sku).toBe('AbC-9');
  });

  it('rejects negative prices and empty names', () => {
    const { deps } = setup();

    const negative = createProduct(deps, { ...baseProduct, sellPrice: -1 });
    expect(negative.ok).toBe(false);
    if (!negative.ok) expect(negative.error.code).toBe('VALIDATION_FAILED');

    const empty = createProduct(deps, { ...baseProduct, name: '   ' });
    expect(empty.ok).toBe(false);
  });

  it('updates product fields without changing stock', () => {
    const { sqlite, deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    const updated = updateProduct(deps, created.value.id, {
      ...baseProduct,
      name: 'Gula Premium',
      sellPrice: 18000,
      stockMilli: 999999,
      minStockMilli: 3000,
    });
    expect(updated.ok).toBe(true);

    const row = sqlite
      .prepare('SELECT name, sell_price, stock_milli, min_stock_milli FROM products WHERE id = ?')
      .get(created.value.id) as {
      name: string;
      sell_price: number;
      stock_milli: number;
      min_stock_milli: number;
    };
    expect(row).toEqual({
      name: 'Gula Premium',
      sell_price: 18000,
      stock_milli: 10000,
      min_stock_milli: 3000,
    });
  });

  it('toggles active state', () => {
    const { sqlite, deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    expect(setProductActive(deps, created.value.id, false).ok).toBe(true);
    const row = sqlite
      .prepare('SELECT is_active FROM products WHERE id = ?')
      .get(created.value.id) as { is_active: number };
    expect(row.is_active).toBe(0);
  });

  it('deletes a product that only has an initial movement', () => {
    const { sqlite, deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    expect(canDeleteProduct(deps.db, created.value.id)).toBe(true);
    expect(deleteProduct(deps, created.value.id).ok).toBe(true);

    expect(
      sqlite.prepare('SELECT COUNT(*) AS count FROM products').get(),
    ).toEqual({ count: 0 });
    expect(
      sqlite.prepare('SELECT COUNT(*) AS count FROM stock_movements').get(),
    ).toEqual({ count: 0 });
  });

  it('rejects deleting a product with an adjustment', () => {
    const { deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    adjustStock(deps, {
      productId: created.value.id,
      direction: 'in',
      qtyMilli: 1000,
      reason: 'restock',
      note: null,
    });

    const result = deleteProduct(deps, created.value.id);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('PRODUCT_IN_USE');
    expect(canDeleteProduct(deps.db, created.value.id)).toBe(false);
  });

  it('rejects deleting a product referenced by a transaction', () => {
    const { deps, sqlite } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    sqlite
      .prepare(
        `INSERT INTO transactions (id, number, business_date, created_at, subtotal, discount_amount, total, payment_method)
         VALUES ('t1', 'TRX-1', '2026-12-03', '2026-12-03T02:00:00.000Z', 15000, 0, 15000, 'cash')`,
      )
      .run();
    sqlite
      .prepare(
        `INSERT INTO transaction_items
         (id, transaction_id, product_id, product_name, unit, qty_milli, unit_price, line_subtotal, discount_share, line_total, unit_cost, line_cost)
         VALUES ('ti1', 't1', ?, 'Gula Pasir', 'pcs', 1000, 15000, 15000, 0, 15000, 10000, 10000)`,
      )
      .run(created.value.id);

    const result = deleteProduct(deps, created.value.id);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('PRODUCT_IN_USE');
    expect(canDeleteProduct(deps.db, created.value.id)).toBe(false);
  });

  it('returns PRODUCT_NOT_FOUND for missing products', () => {
    const { deps } = setup();
    const result = deleteProduct(deps, 'missing');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it('filters products by status, category, search, and low stock', () => {
    const { deps } = setup();
    const category = createCategory(deps, { name: 'Sembako' });
    if (!category.ok) throw category.error;

    createProduct(deps, {
      ...baseProduct,
      name: 'Gula Pasir',
      sku: 'GULA-1',
      categoryId: category.value.id,
      stockMilli: 1000,
      minStockMilli: 2000,
    });
    createProduct(deps, {
      ...baseProduct,
      name: 'Kopi Bubuk',
      sku: null,
      trackStock: false,
      stockMilli: 0,
      minStockMilli: 0,
      isActive: false,
    });

    const active = listProductRows(
      deps.db,
      { search: '', categoryId: null, status: 'active', lowStockOnly: false },
      50,
    );
    expect(active.map((row) => row.name)).toEqual(['Gula Pasir']);

    const all = listProductRows(
      deps.db,
      { search: '', categoryId: null, status: 'all', lowStockOnly: false },
      50,
    );
    expect(all).toHaveLength(2);

    const byCategory = listProductRows(
      deps.db,
      { search: '', categoryId: category.value.id, status: 'all', lowStockOnly: false },
      50,
    );
    expect(byCategory.map((row) => row.name)).toEqual(['Gula Pasir']);
    expect(byCategory[0]?.categoryName).toBe('Sembako');

    const bySearch = listProductRows(
      deps.db,
      { search: 'kopi', categoryId: null, status: 'all', lowStockOnly: false },
      50,
    );
    expect(bySearch.map((row) => row.name)).toEqual(['Kopi Bubuk']);

    const bySku = listProductRows(
      deps.db,
      { search: 'gula-1', categoryId: null, status: 'all', lowStockOnly: false },
      50,
    );
    expect(bySku.map((row) => row.name)).toEqual(['Gula Pasir']);

    const low = listProductRows(
      deps.db,
      { search: '', categoryId: null, status: 'all', lowStockOnly: true },
      50,
    );
    expect(low.map((row) => row.name)).toEqual(['Gula Pasir']);

    const paginated = listProductRows(
      deps.db,
      { search: '', categoryId: null, status: 'all', lowStockOnly: false },
      1,
      1,
    );
    expect(paginated).toHaveLength(1);
  });

  it('escapes LIKE wildcards in product search', () => {
    const { deps } = setup();
    createProduct(deps, baseProduct);

    const wildcard = listProductRows(
      deps.db,
      { search: '%', categoryId: null, status: 'all', lowStockOnly: false },
      50,
    );
    expect(wildcard).toEqual([]);
  });

  it('touches last_write_at on writes', () => {
    const { deps } = setup();
    createProduct(deps, baseProduct);
    expect(getSetting<string>(deps.db, 'last_write_at')).toBe('2026-12-03T02:00:00.000Z');
  });
});

describe('category service', () => {
  it('creates, renames, lists and deletes categories', () => {
    const { deps } = setup();

    const created = createCategory(deps, { name: '  Minuman ' });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(updateCategory(deps, created.value.id, { name: 'Minuman Dingin' }).ok).toBe(true);
    expect(listCategories(deps.db, 50)).toEqual([
      { id: created.value.id, name: 'Minuman Dingin', productCount: 0 },
    ]);

    expect(deleteCategory(deps, created.value.id).ok).toBe(true);
    expect(listCategories(deps.db, 50)).toEqual([]);
  });

  it('rejects category names over 50 characters', () => {
    const { deps } = setup();
    const result = createCategory(deps, { name: 'x'.repeat(51) });
    expect(result.ok).toBe(false);
  });

  it('rejects duplicate names case-insensitively', () => {
    const { deps } = setup();
    createCategory(deps, { name: 'Minuman' });

    const result = createCategory(deps, { name: 'minuman' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('CATEGORY_DUPLICATE');
  });

  it('rejects deleting a category used by any product', () => {
    const { deps } = setup();
    const category = createCategory(deps, { name: 'Minuman' });
    if (!category.ok) throw category.error;

    createProduct(deps, { ...baseProduct, categoryId: category.value.id, isActive: false, sku: null });

    const result = deleteCategory(deps, category.value.id);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('CATEGORY_IN_USE');
  });
});

describe('stock service', () => {
  it('adds and subtracts stock with ledger entries', () => {
    const { sqlite, deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    const added = adjustStock(deps, {
      productId: created.value.id,
      direction: 'in',
      qtyMilli: 2000,
      reason: 'restock',
      note: 'Dari supplier',
    });
    expect(added.ok).toBe(true);
    if (added.ok) expect(added.value.stockAfterMilli).toBe(12000);

    const removed = adjustStock(deps, {
      productId: created.value.id,
      direction: 'out',
      qtyMilli: 15000,
      reason: 'rusak',
      note: null,
    });
    expect(removed.ok).toBe(true);
    if (removed.ok) expect(removed.value.stockAfterMilli).toBe(-3000);

    const product = sqlite
      .prepare('SELECT stock_milli FROM products WHERE id = ?')
      .get(created.value.id) as { stock_milli: number };
    expect(product.stock_milli).toBe(-3000);

    const movements = sqlite
      .prepare(
        "SELECT type, qty_change_milli, stock_before_milli, stock_after_milli FROM stock_movements WHERE product_id = ? ORDER BY rowid",
      )
      .all(created.value.id) as Array<{
      type: string;
      qty_change_milli: number;
      stock_before_milli: number;
      stock_after_milli: number;
    }>;
    expect(movements).toEqual([
      { type: 'initial', qty_change_milli: 10000, stock_before_milli: 0, stock_after_milli: 10000 },
      {
        type: 'adjustment_in',
        qty_change_milli: 2000,
        stock_before_milli: 10000,
        stock_after_milli: 12000,
      },
      {
        type: 'adjustment_out',
        qty_change_milli: -15000,
        stock_before_milli: 12000,
        stock_after_milli: -3000,
      },
    ]);
  });

  it('rejects untracked products and invalid quantities', () => {
    const { deps } = setup();
    const created = createProduct(deps, { ...baseProduct, trackStock: false });
    if (!created.ok) throw created.error;

    expect(
      adjustStock(deps, {
        productId: created.value.id,
        direction: 'in',
        qtyMilli: 1000,
        reason: 'restock',
        note: null,
      }).ok,
    ).toBe(false);

    const tracked = createProduct(deps, { ...baseProduct, sku: null });
    if (!tracked.ok) throw tracked.error;

    expect(
      adjustStock(deps, {
        productId: tracked.value.id,
        direction: 'in',
        qtyMilli: 0,
        reason: 'restock',
        note: null,
      }).ok,
    ).toBe(false);
  });

  it('rejects stok awal as a manual reason', () => {
    const { deps } = setup();
    const created = createProduct(deps, baseProduct);
    if (!created.ok) throw created.error;

    const result = adjustStock(deps, {
      productId: created.value.id,
      direction: 'in',
      qtyMilli: 1000,
      reason: 'stok awal' as never,
      note: null,
    });
    expect(result.ok).toBe(false);
  });

  it('computes summary and critical stock', async () => {
    const { deps } = setup();
    createProduct(deps, baseProduct);
    createProduct(deps, {
      ...baseProduct,
      sku: null,
      name: 'Kopi',
      stockMilli: 1000,
      minStockMilli: 2000,
      costPrice: 5000,
    });
    createProduct(deps, {
      ...baseProduct,
      sku: null,
      name: 'Nonaktif',
      stockMilli: 0,
      minStockMilli: 5000,
      isActive: false,
    });

    const summary = getStockSummary(deps.db);
    expect(summary.value).toBe(105000);
    expect(summary.trackedCount).toBe(3);
    expect(summary.criticalCount).toBe(1);
  });
});
