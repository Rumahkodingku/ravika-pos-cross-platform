import { roundHalfUp } from '@/core/domain/money';
import { asBusinessDate } from '@/core/domain/date';
import { endOfBusinessDateExclusiveIso } from '@/core/domain/date-range';
import type { ReportStockRow } from '@/features/reports/types';
import type { AsyncReadClient } from './types';

type RawStockRow = {
  id: string;
  name: string;
  unit: string;
  isActive: number;
  stockMilli: number;
  minStockMilli: number;
  costPrice: number;
};

function toStockRow(row: RawStockRow): ReportStockRow {
  const isActive = row.isActive === 1;
  return {
    id: row.id,
    name: row.name,
    unit: row.unit,
    isActive,
    stockMilli: row.stockMilli,
    minStockMilli: row.minStockMilli,
    costPrice: row.costPrice,
    stockValue: roundHalfUp((row.stockMilli * row.costPrice) / 1000),
    isCritical: isActive && row.stockMilli <= row.minStockMilli,
  };
}

const stockQuery = `WITH future AS (
  SELECT product_id, SUM(qty_change_milli) AS change
  FROM stock_movements
  WHERE business_date > ?
  GROUP BY product_id
)
SELECT p.id, p.name, p.unit, p.is_active AS isActive,
  p.stock_milli - COALESCE(f.change, 0) AS stockMilli,
  p.min_stock_milli AS minStockMilli, p.cost_price AS costPrice
FROM products p
LEFT JOIN future f ON f.product_id = p.id
WHERE p.track_stock = 1 AND p.created_at < ?
ORDER BY p.is_active DESC, p.name ASC`;

export async function getReportStock(
  client: AsyncReadClient,
  date: string,
  limit: number,
  offset: number,
): Promise<{ rows: ReportStockRow[]; totalCount: number; totalValue: number }> {
  const endIso = endOfBusinessDateExclusiveIso(asBusinessDate(date));

  const [page, all] = await Promise.all([
    client.getAllAsync<RawStockRow>(`${stockQuery} LIMIT ? OFFSET ?`, date, endIso, limit, offset),
    client.getAllAsync<RawStockRow>(stockQuery, date, endIso),
  ]);

  const rows = all.map(toStockRow);
  return {
    rows: page.map(toStockRow),
    totalCount: rows.length,
    totalValue: rows.reduce((sum, row) => sum + row.stockValue, 0),
  };
}
