import type { CriticalStockRow } from '@/features/inventory/types';

export type DashboardCloseStatus = 'none' | 'closed' | 'stale';

export type DashboardData = {
  date: string;
  salesNet: number;
  transactionCount: number;
  grossProfit: number;
  expenses: number;
  expectedCash: number;
  closeStatus: DashboardCloseStatus;
  closeActualCash: number | null;
  productCount: number;
  todayTransactionCount: number;
  criticalStock: CriticalStockRow[];
  topProducts: { id: string | null; name: string; qtyNetMilli: number }[];
};
