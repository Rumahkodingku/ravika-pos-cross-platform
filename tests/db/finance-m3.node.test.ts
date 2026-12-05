import { describe, expect, it } from '@jest/globals';
import { eq } from 'drizzle-orm';

import type { AppDatabase } from '@/db/types';
import { seedDefaultExpenseCategories } from '@/db/seed';
import { createProduct } from '@/features/catalog/services/product.service';
import type { ProductInput } from '@/features/catalog/services/product.service';
import { checkout } from '@/features/sales/services/checkout.service';
import { createReturn } from '@/features/sales/services/return.service';
import {
  createExpense,
  deleteExpense,
  updateExpense,
} from '@/features/finance/services/expense.service';
import {
  createExpenseCategory,
  deleteExpenseCategory,
  renameExpenseCategory,
} from '@/features/finance/services/expense-category.service';
import {
  getCloseFormData,
  getDailyCloseRecap,
  saveDailyClose,
} from '@/features/finance/services/daily-close.service';
import { listDailyCloses } from '@/features/finance/repositories/daily-close.repository';
import { countCategoryUsage } from '@/features/finance/services/expense.service';
import {
  getReportExpenses,
  getReportProducts,
  getReportSummary,
  getReportTransactions,
} from '@/db/read-models/reports';
import { getReportStock } from '@/db/read-models/stock';
import { getDashboardData } from '@/db/read-models/dashboard';
import { asc } from 'drizzle-orm';
import { expenses as expenseTable, transactionItems } from '@/db/schema';
import { createTestDb } from '../helpers/test-db';
import { createTestDeps } from '../helpers/test-deps';
import { createTestReadClient } from '../helpers/test-read-client';

const defaultCategoryId = '11111111-1111-4111-8111-111111111111';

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

function setup(now = '2026-12-05T02:00:00.000Z') {
  const { sqlite, db } = createTestDb();
  const appDb = db as unknown as AppDatabase;
  seedDefaultExpenseCategories(appDb);
  const base = createTestDeps(appDb, now);
  let current = new Date(now);
  const deps = { ...base, clock: { now: () => current } };
  const setNow = (value: string) => {
    current = new Date(value);
  };
  return { sqlite, appDb, deps, setNow, client: createTestReadClient(sqlite) };
}

function addProduct(deps: ReturnType<typeof setup>['deps'], overrides: Partial<ProductInput> = {}) {
  const created = createProduct(deps, { ...baseProduct, ...overrides });
  if (!created.ok) throw created.error;
  return created.value.id;
}

function sell(
  deps: ReturnType<typeof setup>['deps'],
  productId: string,
  options: {
    qtyMilli?: number;
    unitPrice?: number;
    payment?: 'cash' | 'qris';
    name?: string;
    sku?: string;
  } = {},
) {
  const qtyMilli = options.qtyMilli ?? 2_000;
  const unitPrice = options.unitPrice ?? 15_000;
  const result = checkout(deps, {
    lines: [
      {
        productId,
        name: options.name ?? 'Gula Pasir',
        sku: options.sku ?? 'GULA-1',
        unit: 'kg',
        unitPrice,
        qtyMilli,
        trackStock: true,
        stockAtAddMilli: 10_000,
      },
    ],
    discount: null,
    payment:
      options.payment === 'qris'
        ? { method: 'qris', cashReceived: null }
        : { method: 'cash', cashReceived: 100_000 },
  });
  if (!result.ok) throw result.error;
  return result.value;
}

function addExpense(
  deps: ReturnType<typeof setup>['deps'],
  categoryId: string,
  amount: number,
  paymentMethod: 'cash' | 'non_cash',
  note: string | null = null,
  businessDate = '2026-12-05',
) {
  const result = createExpense(deps, {
    businessDate,
    categoryId,
    amount,
    paymentMethod,
    note,
  });
  if (!result.ok) throw result.error;
  return result.value.id;
}

describe('M3 finance database', () => {
  it('creates, updates, soft deletes, and locks expense dates', () => {
    const { sqlite, deps } = setup();
    const id = addExpense(deps, defaultCategoryId, 20_000, 'cash', 'Gas');

    expect(
      sqlite.prepare('SELECT amount, note, deleted_at FROM expenses WHERE id = ?').get(id),
    ).toEqual({ amount: 20_000, note: 'Gas', deleted_at: null });

    const updated = updateExpense(deps, id, {
      businessDate: '2026-12-05',
      categoryId: defaultCategoryId,
      amount: 25_000,
      paymentMethod: 'non_cash',
      note: null,
    });
    expect(updated.ok).toBe(true);
    expect(
      sqlite.prepare('SELECT amount, payment_method FROM expenses WHERE id = ?').get(id),
    ).toEqual({ amount: 25_000, payment_method: 'non_cash' });

    const close = saveDailyClose(deps, {
      businessDate: '2026-12-05',
      openingCash: 0,
      actualCash: 0,
      note: null,
    });
    expect(close.ok).toBe(true);

    const locked = updateExpense(deps, id, {
      businessDate: '2026-12-04',
      categoryId: defaultCategoryId,
      amount: 25_000,
      paymentMethod: 'non_cash',
      note: null,
    });
    expect(locked.ok).toBe(false);
    if (!locked.ok) expect(locked.error.code).toBe('EXPENSE_DATE_LOCKED');

    const deleted = deleteExpense(deps, id);
    expect(deleted.ok).toBe(true);
    expect(
      sqlite.prepare('SELECT deleted_at FROM expenses WHERE id = ?').get(id),
    ).toMatchObject({ deleted_at: expect.any(String) });
    expect(deleteExpense(deps, id).ok).toBe(false);
  });

  it('protects default and used categories, including soft-deleted usage', () => {
    const { deps } = setup();

    const defaultDelete = deleteExpenseCategory(deps, defaultCategoryId);
    expect(defaultDelete.ok).toBe(false);
    if (!defaultDelete.ok) expect(defaultDelete.error.code).toBe('EXPENSE_CATEGORY_DEFAULT');

    const rename = renameExpenseCategory(deps, defaultCategoryId, { name: 'Belanja' });
    expect(rename.ok).toBe(true);

    const custom = createExpenseCategory(deps, { name: 'Listrik' });
    expect(custom.ok).toBe(true);
    if (!custom.ok) return;

    const duplicate = createExpenseCategory(deps, { name: '  listrik ' });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error.code).toBe('EXPENSE_CATEGORY_DUPLICATE');

    const expenseId = addExpense(deps, custom.value.id, 50_000, 'cash');
    expect(countCategoryUsage(deps.db, custom.value.id)).toBe(1);
    deleteExpense(deps, expenseId);

    const usedDelete = deleteExpenseCategory(deps, custom.value.id);
    expect(usedDelete.ok).toBe(false);
    if (!usedDelete.ok) expect(usedDelete.error.code).toBe('EXPENSE_CATEGORY_IN_USE');

    const unused = createExpenseCategory(deps, { name: 'Lain-lain' });
    expect(unused.ok).toBe(true);
    if (unused.ok) expect(deleteExpenseCategory(deps, unused.value.id).ok).toBe(true);
  });

  it('saves an accurate close, marks strong stale, and keeps reclose opening cash', async () => {
    const { deps, client, setNow } = setup();
    const productId = addProduct(deps);
    sell(deps, productId, { qtyMilli: 2_000 });
    sell(deps, productId, { qtyMilli: 1_000, payment: 'qris' });
    addExpense(deps, defaultCategoryId, 5_000, 'cash');

    const form = getCloseFormData(deps.db, '2026-12-05', deps.clock);
    expect(form.ok).toBe(true);
    if (!form.ok) return;
    expect(form.value.components).toEqual({
      cashSales: 30_000,
      nonCashSales: 15_000,
      cashRefunds: 0,
      nonCashRefunds: 0,
      cashExpenses: 5_000,
      nonCashExpenses: 0,
    });
    expect(form.value.expectedCash).toBe(25_000);
    expect(form.value.openingCash).toBe(0);

    const saved = saveDailyClose(deps, {
      businessDate: '2026-12-05',
      openingCash: 0,
      actualCash: 24_000,
      note: 'Cek kas',
    });
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(saved.value.expectedCash).toBe(25_000);
    expect(saved.value.difference).toBe(-1_000);

    const recap = getDailyCloseRecap(deps.db, '2026-12-05');
    expect(recap.ok).toBe(true);
    if (!recap.ok) return;
    expect(recap.value.isStale).toBe(false);

    setNow('2026-12-05T03:00:00.000Z');
    sell(deps, productId, { qtyMilli: 1_000 });
    const stale = getDailyCloseRecap(deps.db, '2026-12-05');
    expect(stale.ok).toBe(true);
    if (stale.ok) expect(stale.value.isStale).toBe(true);

    const recloseForm = getCloseFormData(deps.db, '2026-12-05', deps.clock);
    expect(recloseForm.ok).toBe(true);
    if (recloseForm.ok) {
      expect(recloseForm.value.openingCash).toBe(0);
      expect(recloseForm.value.actualCash).toBe(24_000);
      expect(recloseForm.value.note).toBe('Cek kas');
    }

    const dashboard = await getDashboardData(client, '2026-12-05');
    expect(dashboard.closeStatus).toBe('stale');
    expect(dashboard.closeActualCash).toBe(24_000);
  });

  it('rejects negative expected cash and invalid close dates', () => {
    const { deps } = setup();
    addExpense(deps, defaultCategoryId, 10_000, 'cash');

    const negative = saveDailyClose(deps, {
      businessDate: '2026-12-05',
      openingCash: 0,
      actualCash: 0,
      note: null,
    });
    expect(negative.ok).toBe(false);
    if (!negative.ok) expect(negative.error.code).toBe('CLOSE_EXPECTED_NEGATIVE');

    const future = saveDailyClose(deps, {
      businessDate: '2026-12-06',
      openingCash: 0,
      actualCash: 0,
      note: null,
    });
    expect(future.ok).toBe(false);
    if (!future.ok) expect(future.error.code).toBe('CLOSE_DATE_INVALID');
  });

  it('reports summary, product rows, and returns outside the period correctly', async () => {
    const { deps, client, setNow } = setup();
    const productId = addProduct(deps);
    const sale = sell(deps, productId, { qtyMilli: 2_000 });
    sell(deps, productId, { qtyMilli: 1_000, payment: 'qris' });

    const itemId = (
      deps.db
        .select()
        .from(transactionItems)
        .where(eq(transactionItems.transactionId, sale.transactionId))
        .get() as { id: string }
    ).id;
    const ret = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId: itemId, qtyMilli: 1_000 }],
      reason: 'Rusak',
    });
    expect(ret.ok).toBe(true);
    if (!ret.ok) return;

    addExpense(deps, defaultCategoryId, 5_000, 'cash');
    addExpense(deps, defaultCategoryId, 2_000, 'non_cash');
    const deleted = addExpense(deps, defaultCategoryId, 3_000, 'cash');
    deleteExpense(deps, deleted);

    const summary = await getReportSummary(client, { from: '2026-12-05', to: '2026-12-05' });
    expect(summary).toMatchObject({
      grossSales: 45_000,
      discount: 0,
      netSales: 45_000,
      returns: 15_000,
      salesNet: 30_000,
      cogs: 20_000,
      grossProfit: 10_000,
      expenses: 7_000,
      transactionCount: 2,
      averageTransaction: 22_500,
      cashSales: 30_000,
      nonCashSales: 15_000,
      cashRefunds: 15_000,
      cashExpenses: 5_000,
      nonCashExpenses: 2_000,
      cashNet: 10_000,
      nonCashNet: 13_000,
      hasIncompleteCost: false,
    });

    const expenses = await getReportExpenses(client, { from: '2026-12-05', to: '2026-12-05' });
    expect(expenses).toMatchObject({ total: 7_000, cashTotal: 5_000, nonCashTotal: 2_000, count: 2 });
    expect(expenses.categories[0]).toMatchObject({ categoryName: 'Pembelian stok', total: 7_000 });

    const products = await getReportProducts(client, { from: '2026-12-05', to: '2026-12-05' }, 50, 0);
    expect(products.rows).toHaveLength(1);
    expect(products.rows[0]).toMatchObject({
      productId,
      qtySoldMilli: 3_000,
      qtyReturnedMilli: 1_000,
      qtyNetMilli: 2_000,
      salesNet: 30_000,
      cogs: 20_000,
      grossProfit: 10_000,
    });

    const transactions = await getReportTransactions(
      client,
      { range: { from: '2026-12-05', to: '2026-12-05' } },
      50,
    );
    expect(transactions.total).toBe(45_000);
    expect(transactions.count).toBe(2);
    expect(transactions.rows).toHaveLength(2);

    const outside = await getReportSummary(client, { from: '2026-12-06', to: '2026-12-06' });
    expect(outside.returns).toBe(0);
  });

  it('shows return-only products with negative net quantity', async () => {
    const { deps, client, setNow } = setup('2026-12-04T02:00:00.000Z');
    const productId = addProduct(deps);
    const sale = sell(deps, productId, { qtyMilli: 2_000 });

    setNow('2026-12-05T02:00:00.000Z');
    const itemId = (
      deps.db
        .select()
        .from(transactionItems)
        .where(eq(transactionItems.transactionId, sale.transactionId))
        .get() as { id: string }
    ).id;
    const ret = createReturn(deps, {
      transactionId: sale.transactionId,
      items: [{ transactionItemId: itemId, qtyMilli: 2_000 }],
      reason: 'Retur besok',
    });
    expect(ret.ok).toBe(true);

    const report = await getReportProducts(
      client,
      { from: '2026-12-05', to: '2026-12-05' },
      50,
      0,
    );
    expect(report.rows).toHaveLength(1);
    expect(report.rows[0]).toMatchObject({
      productId,
      qtySoldMilli: 0,
      qtyReturnedMilli: 2_000,
      qtyNetMilli: -2_000,
      salesNet: -30_000,
      cogs: -20_000,
    });
  });

  it('reports historical stock from current stock minus future movements', async () => {
    const { deps, client, setNow } = setup('2026-12-04T02:00:00.000Z');
    const productId = addProduct(deps);
    addProduct(deps, { name: 'Tanpa lacak', sku: 'NO-TRACK', trackStock: false });
    setNow('2026-12-05T02:00:00.000Z');
    sell(deps, productId, { qtyMilli: 2_000 });

    const yesterday = await getReportStock(client, '2026-12-04', 50, 0);
    expect(yesterday.rows).toHaveLength(1);
    expect(yesterday.rows[0]).toMatchObject({
      id: productId,
      stockMilli: 10_000,
      stockValue: 100_000,
      isCritical: false,
    });

    const today = await getReportStock(client, '2026-12-05', 50, 0);
    expect(today.rows[0]).toMatchObject({ stockMilli: 8_000, stockValue: 80_000 });
    expect(today.totalCount).toBe(1);
  });

  it('builds dashboard metrics, top products, critical stock, and expected cash', async () => {
    const { deps, client, setNow } = setup();
    const productId = addProduct(deps);
    addProduct(deps, {
      name: 'Kopi',
      sku: 'KOPI-1',
      stockMilli: 500,
      minStockMilli: 1_000,
    });
    sell(deps, productId, { qtyMilli: 2_000 });
    addExpense(deps, defaultCategoryId, 5_000, 'cash');

    const dashboard = await getDashboardData(client, '2026-12-05');
    expect(dashboard).toMatchObject({
      salesNet: 30_000,
      transactionCount: 1,
      grossProfit: 10_000,
      expenses: 5_000,
      expectedCash: 25_000,
      closeStatus: 'none',
      closeActualCash: null,
      productCount: 2,
      todayTransactionCount: 1,
    });
    expect(dashboard.topProducts[0]).toMatchObject({ id: productId, qtyNetMilli: 2_000 });
    expect(dashboard.criticalStock).toHaveLength(1);
    expect(dashboard.criticalStock[0]?.name).toBe('Kopi');
  });

  it('closes an empty day and lists stale history in one query', () => {
    const { deps, setNow } = setup();
    const saved = saveDailyClose(deps, {
      businessDate: '2026-12-05',
      openingCash: 0,
      actualCash: 0,
      note: null,
    });
    expect(saved.ok).toBe(true);

    const emptyHistory = listDailyCloses(deps.db, 50);
    expect(emptyHistory).toHaveLength(1);
    expect(emptyHistory[0]?.isStale).toBe(false);

    setNow('2026-12-05T03:00:00.000Z');
    addExpense(deps, defaultCategoryId, 1_000, 'non_cash');
    const staleHistory = listDailyCloses(deps.db, 50);
    expect(staleHistory[0]?.isStale).toBe(true);
  });

  it('marks history stale when an older expense is edited after close', () => {
    const { deps, setNow } = setup();
    addExpense(deps, defaultCategoryId, 1_000, 'non_cash');
    setNow('2026-12-05T02:01:00.000Z');
    const newer = addExpense(deps, defaultCategoryId, 2_000, 'non_cash');
    setNow('2026-12-05T02:05:00.000Z');
    expect(
      saveDailyClose(deps, {
        businessDate: '2026-12-05',
        openingCash: 0,
        actualCash: 0,
        note: null,
      }).ok,
    ).toBe(true);

    const older = deps.db
      .select({ id: expenseTable.id })
      .from(expenseTable)
      .orderBy(asc(expenseTable.createdAt))
      .get() as { id: string };
    setNow('2026-12-05T03:00:00.000Z');
    expect(
      updateExpense(deps, older.id, {
        businessDate: '2026-12-05',
        categoryId: defaultCategoryId,
        amount: 1_500,
        paymentMethod: 'non_cash',
        note: null,
      }).ok,
    ).toBe(true);

    const history = listDailyCloses(deps.db, 50);
    expect(history[0]?.isStale).toBe(true);
    expect(newer).toBeTruthy();
  });

  it('uses the M3 indexes for finance filters', () => {
    const { sqlite } = setup();
    const names = (
      sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type = 'index'")
        .all() as { name: string }[]
    ).map((row) => row.name);

    expect(names).toEqual(
      expect.arrayContaining([
        'transactions_business_date_payment_idx',
        'expenses_business_date_deleted_idx',
        'expenses_business_date_method_idx',
        'stock_movements_business_date_product_idx',
        'products_created_at_idx',
      ]),
    );

    const plan = sqlite
      .prepare(
        'EXPLAIN QUERY PLAN SELECT product_id, SUM(qty_change_milli) FROM stock_movements WHERE business_date > ? GROUP BY product_id',
      )
      .all('2026-12-05') as { detail: string }[];
    expect(plan.map((row) => row.detail).join(' | ')).toContain('stock_movements_');
  });

  it('marks expense edits and deletes after close as stale', () => {
    const { deps, setNow } = setup();
    const id = addExpense(deps, defaultCategoryId, 5_000, 'non_cash');
    saveDailyClose(deps, {
      businessDate: '2026-12-05',
      openingCash: 0,
      actualCash: 0,
      note: null,
    });

    setNow('2026-12-05T03:00:00.000Z');
    const edit = updateExpense(deps, id, {
      businessDate: '2026-12-05',
      categoryId: defaultCategoryId,
      amount: 6_000,
      paymentMethod: 'cash',
      note: null,
    });
    expect(edit.ok).toBe(true);

    const recap = getDailyCloseRecap(deps.db, '2026-12-05');
    expect(recap.ok).toBe(true);
    if (recap.ok) expect(recap.value.isStale).toBe(true);
  });
});
