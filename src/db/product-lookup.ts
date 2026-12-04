import { eq } from 'drizzle-orm';

import { products } from './schema';
import type { Executor } from './types';

export type StockProduct = {
  id: string;
  name: string;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
};

export function findStockProduct(db: Executor, id: string): StockProduct | null {
  return (
    db
      .select({
        id: products.id,
        name: products.name,
        unit: products.unit,
        trackStock: products.trackStock,
        stockMilli: products.stockMilli,
        minStockMilli: products.minStockMilli,
      })
      .from(products)
      .where(eq(products.id, id))
      .get() ?? null
  );
}
