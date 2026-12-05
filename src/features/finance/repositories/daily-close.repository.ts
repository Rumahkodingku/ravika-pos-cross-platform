import { and, desc, eq, lt, sql } from 'drizzle-orm';

import type { BusinessDate } from '@/core/domain/date';
import { dailyCloses, expenses, returns, transactions } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type {
  CloseCashComponents,
  DailyCloseHistoryRow,
  DailyCloseRow,
} from '../types';

const dailyCloseColumns = {
  id: dailyCloses.id,
  businessDate: dailyCloses.businessDate,
  openingCash: dailyCloses.openingCash,
  cashSales: dailyCloses.cashSales,
  nonCashSales: dailyCloses.nonCashSales,
  cashRefunds: dailyCloses.cashRefunds,
  nonCashRefunds: dailyCloses.nonCashRefunds,
  cashExpenses: dailyCloses.cashExpenses,
  nonCashExpenses: dailyCloses.nonCashExpenses,
  expectedCash: dailyCloses.expectedCash,
  actualCash: dailyCloses.actualCash,
  difference: dailyCloses.difference,
  note: dailyCloses.note,
  closedAt: dailyCloses.closedAt,
  updatedAt: dailyCloses.updatedAt,
};

export function findDailyClose(db: Executor, date: string): DailyCloseRow | null {
  return (
    (db
      .select(dailyCloseColumns)
      .from(dailyCloses)
      .where(eq(dailyCloses.businessDate, date))
      .get() as DailyCloseRow | undefined) ?? null
  );
}

export function hasDailyClose(db: Executor, date: string): boolean {
  return Boolean(
    db
      .select({ id: dailyCloses.id })
      .from(dailyCloses)
      .where(eq(dailyCloses.businessDate, date))
      .get(),
  );
}

export function listCloseDates(db: Executor): BusinessDate[] {
  const rows = db
    .select({ businessDate: dailyCloses.businessDate })
    .from(dailyCloses)
    .orderBy(desc(dailyCloses.businessDate))
    .all();
  return rows.map((row) => row.businessDate as BusinessDate);
}

export function findLatestCloseBefore(db: Executor, date: string): DailyCloseRow | null {
  return (
    (db
      .select(dailyCloseColumns)
      .from(dailyCloses)
      .where(lt(dailyCloses.businessDate, date))
      .orderBy(desc(dailyCloses.businessDate))
      .limit(1)
      .get() as DailyCloseRow | undefined) ?? null
  );
}

export function findLatestCloseDate(db: Executor): BusinessDate | null {
  const row = db
    .select({ value: sql<string | null>`MAX(${dailyCloses.businessDate})` })
    .from(dailyCloses)
    .get();
  return (row?.value as BusinessDate | null) ?? null;
}

function sumByMethod(rows: { method: string | null; total: number }[]) {
  return rows.reduce(
    (total, row) => {
      if (row.method === 'cash') total.cash += row.total;
      else total.nonCash += row.total;
      return total;
    },
    { cash: 0, nonCash: 0 },
  );
}

export function getCloseCashComponents(tx: Executor, date: string): CloseCashComponents {
  const sales = tx
    .select({
      method: transactions.paymentMethod,
      total: sql<number>`COALESCE(SUM(${transactions.total}), 0)`,
    })
    .from(transactions)
    .where(eq(transactions.businessDate, date))
    .groupBy(transactions.paymentMethod)
    .all() as { method: string; total: number }[];

  const refunds = tx
    .select({
      method: returns.refundMethod,
      total: sql<number>`COALESCE(SUM(${returns.totalRefund}), 0)`,
    })
    .from(returns)
    .where(eq(returns.businessDate, date))
    .groupBy(returns.refundMethod)
    .all() as { method: string; total: number }[];

  const expenseRows = tx
    .select({
      method: expenses.paymentMethod,
      total: sql<number>`COALESCE(SUM(${expenses.amount}), 0)`,
    })
    .from(expenses)
    .where(and(eq(expenses.businessDate, date), sql`${expenses.deletedAt} IS NULL`))
    .groupBy(expenses.paymentMethod)
    .all() as { method: string; total: number }[];

  const salesTotal = sumByMethod(sales);
  const refundTotal = sumByMethod(refunds);
  const expenseTotal = sumByMethod(expenseRows);

  return {
    cashSales: salesTotal.cash,
    nonCashSales: salesTotal.nonCash,
    cashRefunds: refundTotal.cash,
    nonCashRefunds: refundTotal.nonCash,
    cashExpenses: expenseTotal.cash,
    nonCashExpenses: expenseTotal.nonCash,
  };
}

export function getLatestMutationAtForDate(tx: Executor, date: string): string | null {
  const transactionRow = tx
    .select({ value: sql<string | null>`MAX(${transactions.createdAt})` })
    .from(transactions)
    .where(eq(transactions.businessDate, date))
    .get();

  const returnRow = tx
    .select({ value: sql<string | null>`MAX(${returns.createdAt})` })
    .from(returns)
    .where(eq(returns.businessDate, date))
    .get();

  const expenseRow = tx
    .select({
      value: sql<string | null>`MAX(MAX(${expenses.createdAt}, ${expenses.updatedAt}, COALESCE(${expenses.deletedAt}, ${expenses.createdAt})))`,
    })
    .from(expenses)
    .where(eq(expenses.businessDate, date))
    .get();

  const values = [transactionRow?.value, returnRow?.value, expenseRow?.value].filter(
    (value): value is string => Boolean(value),
  );
  return values.length > 0 ? values.sort().at(-1)! : null;
}

export function isDateStale(
  tx: Executor,
  date: string,
  closedAt: string,
): boolean {
  const latest = getLatestMutationAtForDate(tx, date);
  return latest !== null && latest > closedAt;
}

type RawCloseRow = {
  id: string;
  business_date: string;
  opening_cash: number;
  cash_sales: number;
  non_cash_sales: number;
  cash_refunds: number;
  non_cash_refunds: number;
  cash_expenses: number;
  non_cash_expenses: number;
  expected_cash: number;
  actual_cash: number;
  difference: number;
  note: string | null;
  closed_at: string;
  updated_at: string;
  is_stale: number;
};

export function listDailyCloses(
  db: Executor,
  limit: number,
  cursor?: { businessDate: string; id: string },
): DailyCloseHistoryRow[] {
  const cursorFilter = cursor
    ? sql`WHERE (dc.business_date < ${cursor.businessDate} OR (dc.business_date = ${cursor.businessDate} AND dc.id < ${cursor.id}))`
    : sql``;

  const rows = db.all(sql`
    SELECT dc.id, dc.business_date, dc.opening_cash, dc.cash_sales, dc.non_cash_sales,
      dc.cash_refunds, dc.non_cash_refunds, dc.cash_expenses, dc.non_cash_expenses,
      dc.expected_cash, dc.actual_cash, dc.difference, dc.note, dc.closed_at, dc.updated_at,
      EXISTS (
        SELECT 1 FROM (
          SELECT business_date, created_at AS changed_at FROM transactions
          UNION ALL
          SELECT business_date, created_at AS changed_at FROM returns
          UNION ALL
          SELECT business_date,
            MAX(MAX(created_at, updated_at, COALESCE(deleted_at, created_at))) AS changed_at
          FROM expenses
          GROUP BY business_date
        ) m
        WHERE m.business_date = dc.business_date AND m.changed_at > dc.closed_at
      ) AS is_stale
    FROM daily_closes dc
    ${cursorFilter}
    ORDER BY dc.business_date DESC, dc.id DESC
    LIMIT ${limit}
  `) as unknown as RawCloseRow[];

  return rows.map((row) => ({
    id: row.id,
    businessDate: row.business_date as BusinessDate,
    openingCash: row.opening_cash,
    cashSales: row.cash_sales,
    nonCashSales: row.non_cash_sales,
    cashRefunds: row.cash_refunds,
    nonCashRefunds: row.non_cash_refunds,
    cashExpenses: row.cash_expenses,
    nonCashExpenses: row.non_cash_expenses,
    expectedCash: row.expected_cash,
    actualCash: row.actual_cash,
    difference: row.difference,
    note: row.note,
    closedAt: row.closed_at,
    updatedAt: row.updated_at,
    isStale: row.is_stale === 1,
  }));
}

export function upsertDailyClose(
  tx: AppTransaction,
  row: typeof dailyCloses.$inferInsert,
): void {
  tx.insert(dailyCloses)
    .values(row)
    .onConflictDoUpdate({
      target: dailyCloses.businessDate,
      set: {
        openingCash: row.openingCash,
        cashSales: row.cashSales,
        nonCashSales: row.nonCashSales,
        cashRefunds: row.cashRefunds,
        nonCashRefunds: row.nonCashRefunds,
        cashExpenses: row.cashExpenses,
        nonCashExpenses: row.nonCashExpenses,
        expectedCash: row.expectedCash,
        actualCash: row.actualCash,
        difference: row.difference,
        note: row.note,
        closedAt: row.closedAt,
        updatedAt: row.updatedAt,
      },
    })
    .run();
}
