import { and, asc, desc, eq, sql } from 'drizzle-orm';

import { categories, products } from '@/db/schema';
import type { Executor } from '@/db/types';
import type { PosCategory, PosProduct, PosProductFilters } from '../types';

function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, '\\$&');
}

export function listPosProducts(
  db: Executor,
  filters: PosProductFilters,
  limit: number,
  offset = 0,
): PosProduct[] {
  const conditions = [eq(products.isActive, true)];

  if (filters.categoryId) conditions.push(eq(products.categoryId, filters.categoryId));

  const term = filters.search.trim();
  if (term) {
    const pattern = `%${escapeLike(term)}%`;
    conditions.push(
      sql`(${products.name} LIKE ${pattern} ESCAPE '\\' OR ${products.sku} LIKE ${pattern} ESCAPE '\\')`,
    );
  }

  return db
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      categoryId: products.categoryId,
      categoryName: categories.name,
      sellPrice: products.sellPrice,
      unit: products.unit,
      trackStock: products.trackStock,
      stockMilli: products.stockMilli,
      minStockMilli: products.minStockMilli,
      isFavorite: products.isFavorite,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(products.isFavorite), asc(products.name), asc(products.id))
    .limit(limit)
    .offset(offset)
    .all();
}

export function listPosCategories(db: Executor, limit: number): PosCategory[] {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .where(
      sql`EXISTS (SELECT 1 FROM ${products} WHERE ${products.categoryId} = ${categories.id} AND ${products.isActive} = 1)`,
    )
    .orderBy(asc(categories.name))
    .limit(limit)
    .all();
}
