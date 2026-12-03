import { asc, count, eq, sql } from 'drizzle-orm';

import { categories, products } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';

export type CategoryRow = {
  id: string;
  name: string;
  productCount: number;
};

export type CategoryRecord = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export function listCategoriesWithCount(db: Executor, limit: number): CategoryRow[] {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      productCount: count(products.id),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.name))
    .limit(limit)
    .all();
}

export function findCategoryById(db: Executor, id: string): CategoryRecord | null {
  return db.select().from(categories).where(eq(categories.id, id)).get() ?? null;
}

export function findCategoryByName(db: Executor, name: string): CategoryRecord | null {
  return db
    .select()
    .from(categories)
    .where(sql`lower(${categories.name}) = lower(${name})`)
    .get() ?? null;
}

export function countProductsInCategory(db: Executor, categoryId: string): number {
  return (
    db.select({ value: count() }).from(products).where(eq(products.categoryId, categoryId)).get()
      ?.value ?? 0
  );
}

export function insertCategory(tx: AppTransaction, input: CategoryRecord): void {
  tx.insert(categories).values(input).run();
}

export function updateCategory(tx: AppTransaction, id: string, name: string, now: string): void {
  tx.update(categories).set({ name, updatedAt: now }).where(eq(categories.id, id)).run();
}

export function deleteCategory(tx: AppTransaction, id: string): void {
  tx.delete(categories).where(eq(categories.id, id)).run();
}
