import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { nowBusinessDate } from '@/core/domain/date';
import { NotFoundError, ValidationError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { products } from '@/db/schema';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import { findProductById } from '@/features/catalog/repositories/product.repository';
import type { AdjustmentReason } from '../types';
import { insertStockMovement } from '../repositories/stock.repository';

export const ADJUSTMENT_REASONS = [
  'restock',
  'rusak',
  'hilang',
  'koreksi',
  'stok opname',
  'lainnya',
] as const;

export const ADJUSTMENT_REASON_LABELS: Record<AdjustmentReason, string> = {
  restock: 'Restock',
  rusak: 'Rusak',
  hilang: 'Hilang',
  koreksi: 'Koreksi',
  'stok opname': 'Stok opname',
  lainnya: 'Lainnya',
};

const adjustStockSchema = z.object({
  productId: z.string().min(1),
  direction: z.enum(['in', 'out']),
  qtyMilli: z.number().int('Qty harus bilangan bulat.').positive('Qty harus lebih dari 0.'),
  reason: z.enum(ADJUSTMENT_REASONS),
  note: z.string().trim().max(200, 'Catatan maksimal 200 karakter.').nullable(),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;

export type AdjustStockResult = {
  movementId: string;
  stockAfterMilli: number;
};

export function adjustStock(deps: AppDeps, input: AdjustStockInput): Result<AdjustStockResult> {
  const parsed = validateCommand(adjustStockSchema, input);
  if (!parsed.ok) return parsed;

  const product = findProductById(deps.db, parsed.value.productId);
  if (!product) return err(new NotFoundError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));
  if (!product.trackStock) {
    return err(new ValidationError({ productId: 'Produk ini tidak melacak stok.' }));
  }

  const changeMilli = parsed.value.direction === 'in' ? parsed.value.qtyMilli : -parsed.value.qtyMilli;
  const stockAfterMilli = product.stockMilli + changeMilli;
  const now = deps.clock.now().toISOString();
  const movementId = deps.ids.newId();
  const reasonLabel = ADJUSTMENT_REASON_LABELS[parsed.value.reason];

  return runInTransaction(deps.db, (tx) => {
    tx.update(products)
      .set({ stockMilli: stockAfterMilli, updatedAt: now })
      .where(eq(products.id, parsed.value.productId))
      .run();

    insertStockMovement(tx, {
      id: movementId,
      productId: parsed.value.productId,
      type: parsed.value.direction === 'in' ? 'adjustment_in' : 'adjustment_out',
      qtyChangeMilli: changeMilli,
      stockBeforeMilli: product.stockMilli,
      stockAfterMilli,
      referenceType: 'adjustment',
      referenceId: null,
      reason: reasonLabel,
      note: parsed.value.note,
      businessDate: nowBusinessDate(deps.clock),
      createdAt: now,
    });

    touchDataChanged(tx, now);
    return ok({ movementId, stockAfterMilli });
  });
}

export { adjustStockSchema };
