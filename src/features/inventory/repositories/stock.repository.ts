import { and, asc, desc, eq, lt, lte } from 'drizzle-orm';

import { deleteInitialStockMovements, insertStockMovementRow } from '@/db/stock-ledger';
import type { NewStockMovement } from '@/db/stock-ledger';

import { products, stockMovements } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type { CriticalStockRow, StockMovementRow } from '../types';

export type { NewStockMovement };

export function insertStockMovement(tx: AppTransaction, input: NewStockMovement): void {
  insertStockMovementRow(tx, input);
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

export function deleteInitialMovements(tx: AppTransaction, productId: string): void {
  deleteInitialStockMovements(tx, productId);
}
