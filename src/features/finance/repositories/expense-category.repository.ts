import { asc, eq, sql } from 'drizzle-orm';

import { expenseCategories, expenses } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type { ExpenseCategoryRow, ExpenseCategoryUsage } from '../types';

export function listExpenseCategoriesWithUsage(db: Executor): ExpenseCategoryUsage[] {
  return db
    .select({
      id: expenseCategories.id,
      name: expenseCategories.name,
      isDefault: expenseCategories.isDefault,
      expenseCount: sql<number>`COUNT(${expenses.id})`,
    })
    .from(expenseCategories)
    .leftJoin(expenses, eq(expenses.categoryId, expenseCategories.id))
    .groupBy(expenseCategories.id)
    .orderBy(asc(expenseCategories.name))
    .all() as ExpenseCategoryUsage[];
}

export function findExpenseCategoryById(
  db: Executor,
  id: string,
): ExpenseCategoryRow | null {
  return db.select().from(expenseCategories).where(eq(expenseCategories.id, id)).get() ?? null;
}

export function findExpenseCategoryByName(
  db: Executor,
  name: string,
): ExpenseCategoryRow | null {
  return (
    db
      .select()
      .from(expenseCategories)
      .where(sql`lower(${expenseCategories.name}) = lower(${name})`)
      .get() ?? null
  );
}

export function insertExpenseCategory(
  tx: AppTransaction,
  row: typeof expenseCategories.$inferInsert,
): void {
  tx.insert(expenseCategories).values(row).run();
}

export function updateExpenseCategory(tx: AppTransaction, id: string, name: string): void {
  tx.update(expenseCategories).set({ name }).where(eq(expenseCategories.id, id)).run();
}

export function deleteExpenseCategory(tx: AppTransaction, id: string): void {
  tx.delete(expenseCategories).where(eq(expenseCategories.id, id)).run();
}
