import { and, asc, count, desc, eq, lt, lte, ne } from 'drizzle-orm';

import { products, stockMovements } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type { CriticalStockRow, StockMovementRow } from '../types';

export type NewStockMovement = {
  id: string;
  productId: string;
  type: 'initial' | 'adjustment_in' | 'adjustment_out';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  referenceType: 'adjustment' | null;
  referenceId: string | null;
  reason: string;
  note: string | null;
  businessDate: string;
  createdAt: string;
};

export function insertStockMovement(tx: AppTransaction, input: NewStockMovement): void {
  tx.insert(stockMovements).values(input).run();
}

export function listStockMovements(
  db: Executor,
  productId: string,
  limit: number,
  before?: string,
): StockMovementRow[] {
  const conditions = [eq(stockMovements.productId, productId)];
  if (before) conditions.push(lt(stockMovements.createdAt, before));

  return db
    .select({
      id: stockMovements.id,
      type: stockMovements.type,
      qtyChangeMilli: stockMovements.qtyChangeMilli,
      stockBeforeMilli: stockMovements.stockBeforeMilli,
      stockAfterMilli: stockMovements.stockAfterMilli,
      reason: stockMovements.reason,
      note: stockMovements.note,
      businessDate: stockMovements.businessDate,
      createdAt: stockMovements.createdAt,
    })
    .from(stockMovements)
    .where(and(...conditions))
    .orderBy(desc(stockMovements.createdAt), desc(stockMovements.id))
    .limit(limit)
    .all();
}

export function listCriticalStock(db: Executor, limit: number): CriticalStockRow[] {
  return db
    .select({
      id: products.id,
      name: products.name,
      unit: products.unit,
      stockMilli: products.stockMilli,
      minStockMilli: products.minStockMilli,
    })
    .from(products)
    .where(
      and(
        eq(products.isActive, true),
        eq(products.trackStock, true),
        lte(products.stockMilli, products.minStockMilli),
      ),
    )
    .orderBy(asc(products.stockMilli))
    .limit(limit)
    .all();
}

export function listTrackedStockForValue(
  db: Executor,
): { stockMilli: number; costPrice: number; isActive: boolean; minStockMilli: number }[] {
  return db
    .select({
      stockMilli: products.stockMilli,
      costPrice: products.costPrice,
      isActive: products.isActive,
      minStockMilli: products.minStockMilli,
    })
    .from(products)
    .where(eq(products.trackStock, true))
    .all();
}

export function countNonInitialMovements(db: Executor, productId: string): number {
  return (
    db
      .select({ value: count() })
      .from(stockMovements)
      .where(and(eq(stockMovements.productId, productId), ne(stockMovements.type, 'initial')))
      .get()?.value ?? 0
  );
}

export function deleteInitialMovements(tx: AppTransaction, productId: string): void {
  tx.delete(stockMovements)
    .where(and(eq(stockMovements.productId, productId), eq(stockMovements.type, 'initial')))
    .run();
}
