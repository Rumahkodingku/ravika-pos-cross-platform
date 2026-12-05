import type { BusinessDate } from '@/core/domain/date';
import type { DateRange } from '@/core/domain/date-range';

export type ExpensePaymentMethod = 'cash' | 'non_cash';

export type ExpenseListFilters = {
  range: DateRange;
  categoryId: string | 'all';
  paymentMethod: ExpensePaymentMethod | 'all';
};

export type ExpenseCursor = {
  businessDate: string;
  createdAt: string;
  id: string;
};

export type ExpenseListRow = {
  id: string;
  businessDate: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseRow = ExpenseListRow;

export type ExpenseCategoryRow = {
  id: string;
  name: string;
  isDefault: boolean;
};

export type ExpenseCategoryUsage = ExpenseCategoryRow & {
  expenseCount: number;
};

export type CloseCashComponents = {
  cashSales: number;
  nonCashSales: number;
  cashRefunds: number;
  nonCashRefunds: number;
  cashExpenses: number;
  nonCashExpenses: number;
};

export type DailyCloseRow = {
  id: string;
  businessDate: BusinessDate;
  openingCash: number;
  cashSales: number;
  nonCashSales: number;
  cashRefunds: number;
  nonCashRefunds: number;
  cashExpenses: number;
  nonCashExpenses: number;
  expectedCash: number;
  actualCash: number;
  difference: number;
  note: string | null;
  closedAt: string;
  updatedAt: string;
};

export type DailyCloseHistoryRow = DailyCloseRow & { isStale: boolean };

export type DailyCloseRecap = DailyCloseRow & { isStale: boolean };

export type CloseFormData = {
  businessDate: BusinessDate;
  existing: DailyCloseRow | null;
  lastClosedDate: BusinessDate | null;
  openingCash: number;
  actualCash: number | null;
  note: string | null;
  components: CloseCashComponents;
  expectedCash: number;
  isStale: boolean;
};

export type DailyCloseInput = {
  businessDate: string;
  openingCash: number;
  actualCash: number;
  note: string | null;
};

export type DailyCloseResult = {
  businessDate: string;
  expectedCash: number;
  difference: number;
};
