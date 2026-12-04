export { StockAdjustScreen } from './screens/stock-adjust-screen';
export { StockMovementsScreen } from './screens/stock-movements-screen';
export { useStockSummary, useCriticalStock, useStockMovements, useAdjustStock } from './hooks/use-stock';
export { ADJUSTMENT_REASONS, ADJUSTMENT_REASON_LABELS } from './services/stock.service';
export type { AdjustStockInput } from './services/stock.service';
export type { AdjustmentReason, CriticalStockRow, StockMovementRow, StockSummary } from './types';
