import { and, desc, eq, gte, isNull, lt, lte, or, sql } from 'drizzle-orm';

import { expenseCategories, expenses } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type {
  ExpenseCursor,
  ExpenseListFilters,
  ExpenseListRow,
  ExpenseRow,
} from '../types';

const listColumns = {
  id: expenses.id,
  businessDate: expenses.businessDate,
  categoryId: expenses.categoryId,
  categoryName: expenseCategories.name,
  amount: expenses.amount,
  paymentMethod: expenses.paymentMethod,
  note: expenses.note,
  createdAt: expenses.createdAt,
  updatedAt: expenses.updatedAt,
};

export function listExpenses(
  db: Executor,
  filters: ExpenseListFilters,
  limit: number,
  cursor?: ExpenseCursor,
): ExpenseListRow[] {
  const conditions = [
    isNull(expenses.deletedAt),
    gte(expenses.businessDate, filters.range.from),
    lte(expenses.businessDate, filters.range.to),
  ];

  if (filters.categoryId !== 'all') {
    conditions.push(eq(expenses.categoryId, filters.categoryId));
  }
  if (filters.paymentMethod !== 'all') {
    conditions.push(eq(expenses.paymentMethod, filters.paymentMethod));
  }
  if (cursor) {
    conditions.push(
      or(
        lt(expenses.businessDate, cursor.businessDate),
        and(
          eq(expenses.businessDate, cursor.businessDate),
          lt(expenses.createdAt, cursor.createdAt),
        ),
        and(
          eq(expenses.businessDate, cursor.businessDate),
          eq(expenses.createdAt, cursor.createdAt),
          lt(expenses.id, cursor.id),
        ),
      )!,
    );
  }

  return db
    .select(listColumns)
    .from(expenses)
    .innerJoin(expenseCategories, eq(expenseCategories.id, expenses.categoryId))
    .where(and(...conditions))
    .orderBy(desc(expenses.businessDate), desc(expenses.createdAt), desc(expenses.id))
    .limit(limit)
    .all() as ExpenseListRow[];
}

export function findExpenseById(db: Executor, id: string): ExpenseRow | null {
  return (
    (db
      .select(listColumns)
      .from(expenses)
      .innerJoin(expenseCategories, eq(expenseCategories.id, expenses.categoryId))
      .where(and(eq(expenses.id, id), isNull(expenses.deletedAt)))
      .get() as ExpenseRow | undefined) ?? null
  );
}

export function insertExpense(tx: AppTransaction, row: typeof expenses.$inferInsert): void {
  tx.insert(expenses).values(row).run();
}

export function updateExpense(
  tx: AppTransaction,
  id: string,
  row: {
    businessDate: string;
    categoryId: string;
    amount: number;
    paymentMethod: 'cash' | 'non_cash';
    note: string | null;
  },
  now: string,
): void {
  tx.update(expenses)
    .set({ ...row, updatedAt: now })
    .where(eq(expenses.id, id))
    .run();
}

export function softDeleteExpense(tx: AppTransaction, id: string, now: string): void {
  tx.update(expenses)
    .set({ deletedAt: now, updatedAt: now })
    .where(eq(expenses.id, id))
    .run();
}

export function countExpensesForCategory(db: Executor, categoryId: string): number {
  return (
    db
      .select({ value: sql<number>`COUNT(*)` })
      .from(expenses)
      .where(eq(expenses.categoryId, categoryId))
      .get()?.value ?? 0
  );
}
