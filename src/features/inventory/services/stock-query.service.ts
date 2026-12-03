import { asRupiah } from '@/core/domain/money';
import { isLowStock, stockValue } from '@/core/domain/stock';
import type { AppDatabase } from '@/db/types';
import type { CriticalStockRow, StockMovementRow, StockSummary } from '@/features/catalog/types';
import {
  listCriticalStock,
  listStockMovements,
  listTrackedStockForValue,
} from '../repositories/stock.repository';

export function getStockSummary(db: AppDatabase): StockSummary {
  const rows = listTrackedStockForValue(db);
  let value = 0;
  let criticalCount = 0;

  for (const row of rows) {
    value += stockValue(row.stockMilli, asRupiah(row.costPrice));
    if (row.isActive && isLowStock(row.stockMilli, row.minStockMilli)) criticalCount += 1;
  }

  return { value, trackedCount: rows.length, criticalCount };
}

export function getCriticalStock(db: AppDatabase, limit = 5): CriticalStockRow[] {
  return listCriticalStock(db, limit);
}

export function getStockMovements(
  db: AppDatabase,
  productId: string,
  limit: number,
  before?: string,
): StockMovementRow[] {
  return listStockMovements(db, productId, limit, before);
}
