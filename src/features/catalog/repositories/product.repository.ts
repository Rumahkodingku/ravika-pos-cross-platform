import { and, asc, count, eq, ne, sql } from 'drizzle-orm';

import { categories, products, returnItems, stockMovements, transactionItems } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type { ProductFilters, ProductListRow } from '../types';

export type NewProduct = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  sellPrice: number;
  costPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UpdateProduct = Omit<NewProduct, 'id' | 'stockMilli' | 'createdAt' | 'updatedAt'>;

const productColumns = {
  id: products.id,
  name: products.name,
  sku: products.sku,
  categoryId: products.categoryId,
  categoryName: categories.name,
  sellPrice: products.sellPrice,
  costPrice: products.costPrice,
  unit: products.unit,
  trackStock: products.trackStock,
  stockMilli: products.stockMilli,
  minStockMilli: products.minStockMilli,
  isFavorite: products.isFavorite,
  isActive: products.isActive,
  createdAt: products.createdAt,
  updatedAt: products.updatedAt,
};

function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, '\\$&');
}

export function findProductById(db: Executor, id: string): ProductListRow | null {
  return (
    db
      .select(productColumns)
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, id))
      .get() ?? null
  );
}

export function findProductBySku(db: Executor, sku: string): { id: string } | null {
  return (
    db
      .select({ id: products.id })
      .from(products)
      .where(sql`lower(${products.sku}) = lower(${sku})`)
      .get() ?? null
  );
}

export function listProducts(
  db: Executor,
  filters: ProductFilters,
  limit: number,
  offset = 0,
): ProductListRow[] {
  const conditions = [];

  if (filters.status === 'active') conditions.push(eq(products.isActive, true));
  if (filters.status === 'inactive') conditions.push(eq(products.isActive, false));
  if (filters.categoryId) conditions.push(eq(products.categoryId, filters.categoryId));
  if (filters.lowStockOnly) {
    conditions.push(
      sql`${products.trackStock} = 1 AND ${products.stockMilli} <= ${products.minStockMilli}`,
    );
  }

  const term = filters.search.trim();
  if (term) {
    const pattern = `%${escapeLike(term)}%`;
    conditions.push(
      sql`(${products.name} LIKE ${pattern} ESCAPE '\\' OR ${products.sku} LIKE ${pattern} ESCAPE '\\')`,
    );
  }

  return db
    .select(productColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(products.name), asc(products.id))
    .limit(limit)
    .offset(offset)
    .all();
}

export function countProductHistory(db: Executor, productId: string) {
  const transactions =
    db
      .select({ value: count() })
      .from(transactionItems)
      .where(eq(transactionItems.productId, productId))
      .get()?.value ?? 0;

  const returned =
    db.select({ value: count() }).from(returnItems).where(eq(returnItems.productId, productId)).get()
      ?.value ?? 0;

  const nonInitialMovements =
    db
      .select({ value: count() })
      .from(stockMovements)
      .where(and(eq(stockMovements.productId, productId), ne(stockMovements.type, 'initial')))
      .get()?.value ?? 0;

  return { transactions, returns: returned, nonInitialMovements };
}

export function hasOnlyInitialMovements(db: Executor, productId: string): boolean {
  const total =
    db.select({ value: count() }).from(stockMovements).where(eq(stockMovements.productId, productId)).get()
      ?.value ?? 0;
  const nonInitial =
    db
      .select({ value: count() })
      .from(stockMovements)
      .where(and(eq(stockMovements.productId, productId), ne(stockMovements.type, 'initial')))
      .get()?.value ?? 0;

  return total > 0 && nonInitial === 0;
}

export function insertProduct(tx: AppTransaction, input: NewProduct): void {
  tx.insert(products).values(input).run();
}

export function updateProduct(tx: AppTransaction, id: string, input: UpdateProduct, now: string): void {
  tx.update(products)
    .set({ ...input, updatedAt: now })
    .where(eq(products.id, id))
    .run();
}

export function setProductActive(tx: AppTransaction, id: string, isActive: boolean, now: string): void {
  tx.update(products).set({ isActive, updatedAt: now }).where(eq(products.id, id)).run();
}

export function deleteProduct(tx: AppTransaction, id: string): void {
  tx.delete(products).where(eq(products.id, id)).run();
}

