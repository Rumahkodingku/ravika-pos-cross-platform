import type { DashboardCloseStatus, DashboardData } from '@/features/dashboard/types';
import { asBusinessDate } from '@/core/domain/date';
import type { CriticalStockRow } from '@/features/inventory/types';
import { getReportSummary } from './reports';
import type { AsyncReadClient } from './types';

type CloseRow = {
  actualCash: number;
  closedAt: string;
};

type LatestMutationRow = { value: string | null };
type CountRow = { value: number };
type TopProductRow = { id: string | null; name: string; qtyNetMilli: number };

export async function getDashboardData(
  client: AsyncReadClient,
  date: string,
): Promise<DashboardData> {
  const [summary, close, previousClose, latestMutation, productCount, criticalStock, topProducts] =
    await Promise.all([
      getReportSummary(client, { from: asBusinessDate(date), to: asBusinessDate(date) }),
      client.getFirstAsync<CloseRow>(
        'SELECT actual_cash AS actualCash, closed_at AS closedAt FROM daily_closes WHERE business_date = ?',
        date,
      ),
      client.getFirstAsync<CloseRow>(
        'SELECT actual_cash AS actualCash, closed_at AS closedAt FROM daily_closes WHERE business_date < ? ORDER BY business_date DESC LIMIT 1',
        date,
      ),
      client.getFirstAsync<LatestMutationRow>(
        `SELECT MAX(changed_at) AS value FROM (
          SELECT created_at AS changed_at FROM transactions WHERE business_date = ?
          UNION ALL
          SELECT created_at AS changed_at FROM returns WHERE business_date = ?
          UNION ALL
          SELECT MAX(created_at, updated_at, COALESCE(deleted_at, created_at)) AS changed_at
          FROM expenses WHERE business_date = ?
        )`,
        date,
        date,
        date,
      ),
      client.getFirstAsync<CountRow>('SELECT COUNT(*) AS value FROM products'),
      client.getAllAsync<CriticalStockRow>(
        `SELECT id, name, unit, stock_milli AS stockMilli, min_stock_milli AS minStockMilli
         FROM products
         WHERE is_active = 1 AND track_stock = 1 AND stock_milli <= min_stock_milli
         ORDER BY stock_milli ASC, name ASC LIMIT 5`,
      ),
      client.getAllAsync<TopProductRow>(
        `WITH sold AS (
          SELECT ti.product_id AS productId, MAX(ti.product_name) AS fallbackName,
            SUM(ti.qty_milli) AS qty
          FROM transaction_items ti
          JOIN transactions t ON t.id = ti.transaction_id
          WHERE t.business_date = ?
          GROUP BY ti.product_id
        ),
        returned AS (
          SELECT ri.product_id AS productId, SUM(ri.qty_milli) AS qty
          FROM return_items ri
          JOIN returns r ON r.id = ri.return_id
          WHERE r.business_date = ?
          GROUP BY ri.product_id
        )
        SELECT s.productId AS id,
          COALESCE(p.name, s.fallbackName, 'Produk') AS name,
          s.qty - COALESCE(r.qty, 0) AS qtyNetMilli
        FROM sold s
        LEFT JOIN returned r ON r.productId = s.productId
        LEFT JOIN products p ON p.id = s.productId
        WHERE s.qty - COALESCE(r.qty, 0) > 0
        ORDER BY qtyNetMilli DESC, name ASC
        LIMIT 3`,
        date,
        date,
      ),
    ]);

  const openingCash = previousClose?.actualCash ?? 0;
  const expectedCash =
    openingCash + summary.cashSales - summary.cashRefunds - summary.cashExpenses;

  let closeStatus: DashboardCloseStatus = 'none';
  if (close) {
    closeStatus =
      latestMutation?.value && latestMutation.value > close.closedAt ? 'stale' : 'closed';
  }

  return {
    date,
    salesNet: summary.salesNet,
    transactionCount: summary.transactionCount,
    grossProfit: summary.grossProfit,
    expenses: summary.expenses,
    expectedCash,
    closeStatus,
    closeActualCash: close?.actualCash ?? null,
    productCount: productCount?.value ?? 0,
    todayTransactionCount: summary.transactionCount,
    criticalStock,
    topProducts,
  };
}
