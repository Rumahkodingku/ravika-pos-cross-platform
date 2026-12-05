import type { DateRange } from '@/core/domain/date-range';
import type { ReportSummary } from './domain/report-formulas';

export type PaymentMethod = 'cash' | 'qris' | 'transfer';
export type TransactionStatus = 'paid' | 'partially_returned' | 'fully_returned';

export type ReportTransactionFilters = {
  range: DateRange;
};

export type ReportTransactionRow = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  total: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  itemCount: number;
};

export type ReportTransactionPage = {
  rows: ReportTransactionRow[];
  total: number;
  count: number;
  nextCursor: { createdAt: string; id: string } | null;
};

export type ReportProductRow = {
  productId: string | null;
  name: string;
  sku: string | null;
  qtySoldMilli: number;
  qtyReturnedMilli: number;
  qtyNetMilli: number;
  salesNet: number;
  cogs: number;
  grossProfit: number;
  returnValue: number;
};

export type ReportStockRow = {
  id: string;
  name: string;
  unit: string;
  isActive: boolean;
  stockMilli: number;
  minStockMilli: number;
  costPrice: number;
  stockValue: number;
  isCritical: boolean;
};

export type ExpenseReportRow = {
  categoryId: string;
  categoryName: string;
  cash: number;
  nonCash: number;
  total: number;
  count: number;
};

export type ExpenseReport = {
  total: number;
  cashTotal: number;
  nonCashTotal: number;
  count: number;
  categories: ExpenseReportRow[];
};

export type { DateRange, ReportSummary };
