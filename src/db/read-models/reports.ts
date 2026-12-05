import type { DateRange } from '@/core/domain/date-range';
import { computeReportSummary } from '@/features/reports/domain/report-formulas';
import type { ReportSummary } from '@/features/reports/domain/report-formulas';
import type {
  ExpenseReport,
  ExpenseReportRow,
  ReportProductRow,
  ReportTransactionFilters,
  ReportTransactionPage,
  ReportTransactionRow,
} from '@/features/reports/types';
import type { AsyncReadClient } from './types';

type SummaryRow = {
  grossSales: number;
  discount: number;
  total: number;
  transactionCount: number;
  cashSales: number;
  nonCashSales: number;
  cogsSales: number;
};

type ReturnsRow = {
  returns: number;
  cogs: number;
  cashRefunds: number;
  nonCashRefunds: number;
};

type ExpensesRow = {
  expenses: number;
  cashExpenses: number;
  nonCashExpenses: number;
};

async function hasIncompleteCost(client: AsyncReadClient, range: DateRange): Promise<boolean> {
  const row = await client.getFirstAsync<{ found: number }>(
    `SELECT EXISTS (
      SELECT 1 FROM transaction_items ti
      JOIN transactions t ON t.id = ti.transaction_id
      WHERE t.business_date BETWEEN ? AND ? AND ti.unit_cost = 0
    ) AS found`,
    range.from,
    range.to,
  );
  return (row?.found ?? 0) === 1;
}

export async function getReportSummary(
  client: AsyncReadClient,
  range: DateRange,
): Promise<ReportSummary> {
  const [summaryRow, returnsRow, expensesRow, incomplete] = await Promise.all([
    client.getFirstAsync<SummaryRow>(
      `SELECT
        COALESCE(SUM(subtotal), 0) AS grossSales,
        COALESCE(SUM(discount_amount), 0) AS discount,
        COALESCE(SUM(total), 0) AS total,
        COUNT(*) AS transactionCount,
        COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total ELSE 0 END), 0) AS cashSales,
        COALESCE(SUM(CASE WHEN payment_method <> 'cash' THEN total ELSE 0 END), 0) AS nonCashSales,
        COALESCE(SUM(cost_total), 0) AS cogsSales
      FROM transactions WHERE business_date BETWEEN ? AND ?`,
      range.from,
      range.to,
    ),
    client.getFirstAsync<ReturnsRow>(
      `SELECT
        COALESCE(SUM(total_refund), 0) AS returns,
        COALESCE(SUM(total_cost_refund), 0) AS cogs,
        COALESCE(SUM(CASE WHEN refund_method = 'cash' THEN total_refund ELSE 0 END), 0) AS cashRefunds,
        COALESCE(SUM(CASE WHEN refund_method <> 'cash' THEN total_refund ELSE 0 END), 0) AS nonCashRefunds
      FROM returns WHERE business_date BETWEEN ? AND ?`,
      range.from,
      range.to,
    ),
    client.getFirstAsync<ExpensesRow>(
      `SELECT
        COALESCE(SUM(amount), 0) AS expenses,
        COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN amount ELSE 0 END), 0) AS cashExpenses,
        COALESCE(SUM(CASE WHEN payment_method = 'non_cash' THEN amount ELSE 0 END), 0) AS nonCashExpenses
      FROM expenses WHERE deleted_at IS NULL AND business_date BETWEEN ? AND ?`,
      range.from,
      range.to,
    ),
    hasIncompleteCost(client, range),
  ]);

  const salesCogs = summaryRow?.cogsSales ?? 0;

  return computeReportSummary({
    grossSales: summaryRow?.grossSales ?? 0,
    discount: summaryRow?.discount ?? 0,
    returns: returnsRow?.returns ?? 0,
    cogs: salesCogs - (returnsRow?.cogs ?? 0),
    expenses: expensesRow?.expenses ?? 0,
    transactionCount: summaryRow?.transactionCount ?? 0,
    cashSales: summaryRow?.cashSales ?? 0,
    nonCashSales: summaryRow?.nonCashSales ?? 0,
    cashRefunds: returnsRow?.cashRefunds ?? 0,
    nonCashRefunds: returnsRow?.nonCashRefunds ?? 0,
    cashExpenses: expensesRow?.cashExpenses ?? 0,
    nonCashExpenses: expensesRow?.nonCashExpenses ?? 0,
    hasIncompleteCost: incomplete,
  });
}

export async function getReportTransactions(
  client: AsyncReadClient,
  filters: ReportTransactionFilters,
  limit: number,
  cursor?: { createdAt: string; id: string },
): Promise<ReportTransactionPage> {
  const cursorClause = cursor
    ? 'AND (created_at < ? OR (created_at = ? AND id < ?))'
    : '';
  const params: (string | number)[] = [filters.range.from, filters.range.to];
  if (cursor) params.push(cursor.createdAt, cursor.createdAt, cursor.id);
  params.push(limit);

  const [rows, aggregate] = await Promise.all([
    client.getAllAsync<ReportTransactionRow>(
      `SELECT id, number, business_date AS businessDate, created_at AS createdAt,
        total, payment_method AS paymentMethod, status, item_count AS itemCount
       FROM transactions
       WHERE business_date BETWEEN ? AND ? ${cursorClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
      ...params,
    ),
    client.getFirstAsync<{ total: number; count: number }>(
      `SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS count
       FROM transactions WHERE business_date BETWEEN ? AND ?`,
      filters.range.from,
      filters.range.to,
    ),
  ]);

  const last = rows.at(-1);
  return {
    rows,
    total: aggregate?.total ?? 0,
    count: aggregate?.count ?? 0,
    nextCursor:
      rows.length === limit && last ? { createdAt: last.createdAt, id: last.id } : null,
  };
}

type ProductRow = {
  productId: string | null;
  name: string;
  sku: string | null;
  qtySold: number;
  qtyReturned: number;
  qtyNet: number;
  salesNet: number;
  cogs: number;
  grossProfit: number;
  returnValue: number;
};

export async function getReportProducts(
  client: AsyncReadClient,
  range: DateRange,
  limit: number,
  offset: number,
): Promise<{ rows: ReportProductRow[]; hasIncompleteCost: boolean }> {
  const [rows, incomplete] = await Promise.all([
    client.getAllAsync<ProductRow>(
      `WITH sold AS (
        SELECT ti.product_id AS productId,
          MAX(ti.product_name) AS fallbackName,
          MAX(ti.sku) AS sku,
          SUM(ti.qty_milli) AS qtySold,
          SUM(ti.line_total) AS sales,
          SUM(ti.line_cost) AS cogs
        FROM transaction_items ti
        JOIN transactions t ON t.id = ti.transaction_id
        WHERE t.business_date BETWEEN ? AND ?
        GROUP BY ti.product_id
      ),
      returned AS (
        SELECT ri.product_id AS productId,
          SUM(ri.qty_milli) AS qtyReturned,
          SUM(ri.refund_amount) AS returnValue,
          SUM(ri.cost_refund) AS costRefund
        FROM return_items ri
        JOIN returns r ON r.id = ri.return_id
        WHERE r.business_date BETWEEN ? AND ?
        GROUP BY ri.product_id
      ),
      combined AS (
        SELECT s.productId AS productId,
          COALESCE(p.name, s.fallbackName, 'Produk') AS name,
          s.sku AS sku,
          s.qtySold AS qtySold,
          COALESCE(r.qtyReturned, 0) AS qtyReturned,
          s.sales - COALESCE(r.returnValue, 0) AS salesNet,
          s.cogs - COALESCE(r.costRefund, 0) AS cogs,
          COALESCE(r.returnValue, 0) AS returnValue
        FROM sold s
        LEFT JOIN returned r ON r.productId = s.productId
        LEFT JOIN products p ON p.id = s.productId
        UNION ALL
        SELECT r.productId,
          COALESCE(p.name, 'Produk'),
          NULL,
          0,
          r.qtyReturned,
          -r.returnValue,
          -r.costRefund,
          r.returnValue
        FROM returned r
        LEFT JOIN sold s ON s.productId = r.productId
        LEFT JOIN products p ON p.id = r.productId
        WHERE s.productId IS NULL
      )
      SELECT productId, name, sku, qtySold, qtyReturned,
        qtySold - qtyReturned AS qtyNet,
        salesNet, cogs, salesNet - cogs AS grossProfit, returnValue
      FROM combined
      ORDER BY salesNet DESC, name ASC
      LIMIT ? OFFSET ?`,
      range.from,
      range.to,
      range.from,
      range.to,
      limit,
      offset,
    ),
    hasIncompleteCost(client, range),
  ]);

  return {
    rows: rows.map((row) => ({
      productId: row.productId,
      name: row.name,
      sku: row.sku,
      qtySoldMilli: row.qtySold,
      qtyReturnedMilli: row.qtyReturned,
      qtyNetMilli: row.qtyNet,
      salesNet: row.salesNet,
      cogs: row.cogs,
      grossProfit: row.grossProfit,
      returnValue: row.returnValue,
    })),
    hasIncompleteCost: incomplete,
  };
}

export async function getReportExpenses(
  client: AsyncReadClient,
  range: DateRange,
): Promise<ExpenseReport> {
  const categories = await client.getAllAsync<ExpenseReportRow>(
    `SELECT c.id AS categoryId, c.name AS categoryName,
      COALESCE(SUM(CASE WHEN e.payment_method = 'cash' THEN e.amount ELSE 0 END), 0) AS cash,
      COALESCE(SUM(CASE WHEN e.payment_method = 'non_cash' THEN e.amount ELSE 0 END), 0) AS nonCash,
      COALESCE(SUM(e.amount), 0) AS total,
      COUNT(e.id) AS count
     FROM expenses e
     JOIN expense_categories c ON c.id = e.category_id
     WHERE e.deleted_at IS NULL AND e.business_date BETWEEN ? AND ?
     GROUP BY c.id
     ORDER BY total DESC, c.name ASC`,
    range.from,
    range.to,
  );

  return {
    total: categories.reduce((sum, row) => sum + row.total, 0),
    cashTotal: categories.reduce((sum, row) => sum + row.cash, 0),
    nonCashTotal: categories.reduce((sum, row) => sum + row.nonCash, 0),
    count: categories.reduce((sum, row) => sum + row.count, 0),
    categories,
  };
}
