import { and, eq } from 'drizzle-orm';

import { stockMovements } from './schema';
import type { AppTransaction } from './types';

export type NewStockMovement = {
  id: string;
  productId: string;
  type: 'initial' | 'adjustment_in' | 'adjustment_out' | 'sale' | 'return';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  referenceType: 'adjustment' | 'transaction' | 'return' | null;
  referenceId: string | null;
  reason: string;
  note: string | null;
  businessDate: string;
  createdAt: string;
};

export function insertStockMovementRow(tx: AppTransaction, input: NewStockMovement): void {
  tx.insert(stockMovements).values(input).run();
}

export function deleteInitialStockMovements(tx: AppTransaction, productId: string): void {
  tx.delete(stockMovements)
    .where(and(eq(stockMovements.productId, productId), eq(stockMovements.type, 'initial')))
    .run();
}
