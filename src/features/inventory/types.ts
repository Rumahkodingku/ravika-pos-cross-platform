export type AdjustmentReason =
  | 'restock'
  | 'rusak'
  | 'hilang'
  | 'koreksi'
  | 'stok opname'
  | 'lainnya';

export type StockSummary = {
  value: number;
  trackedCount: number;
  criticalCount: number;
};

export type CriticalStockRow = {
  id: string;
  name: string;
  unit: string;
  stockMilli: number;
  minStockMilli: number;
};

export type StockMovementRow = {
  id: string;
  type: 'sale' | 'return' | 'adjustment_in' | 'adjustment_out' | 'initial';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  reason: string | null;
  note: string | null;
  businessDate: string;
  createdAt: string;
};
