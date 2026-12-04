import { eq } from 'drizzle-orm';

import { NotFoundError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import type { BusinessDate } from '@/core/domain/date';
import { products } from '@/db/schema';
import { insertStockMovementRow } from '@/db/stock-ledger';
import type { AppTransaction } from '@/db/types';

export type SaleStockItem = {
  productId: string;
  qtyMilli: number;
  movementId: string;
};

export type ReturnStockItem = {
  productId: string;
  qtyMilli: number;
  movementId: string;
};

type StockInput = {
  items: { productId: string; qtyMilli: number; movementId: string }[];
  businessDate: BusinessDate;
  createdAt: string;
};

function applyStock(
  tx: AppTransaction,
  input: StockInput,
  type: 'sale' | 'return',
  referenceType: 'transaction' | 'return',
  referenceId: string,
  reason: string,
): Result<void> {
  for (const item of input.items) {
    const product = tx
      .select({
        id: products.id,
        trackStock: products.trackStock,
        stockMilli: products.stockMilli,
      })
      .from(products)
      .where(eq(products.id, item.productId))
      .get();

    if (!product) {
      return err(new NotFoundError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));
    }

    if (!product.trackStock) continue;

    const qtyChangeMilli = type === 'sale' ? -item.qtyMilli : item.qtyMilli;
    const stockAfterMilli = product.stockMilli + qtyChangeMilli;

    tx.update(products)
      .set({ stockMilli: stockAfterMilli, updatedAt: input.createdAt })
      .where(eq(products.id, item.productId))
      .run();

    insertStockMovementRow(tx, {
      id: item.movementId,
      productId: item.productId,
      type,
      qtyChangeMilli,
      stockBeforeMilli: product.stockMilli,
      stockAfterMilli,
      referenceType,
      referenceId,
      reason,
      note: null,
      businessDate: input.businessDate,
      createdAt: input.createdAt,
    });
  }

  return ok(undefined);
}

export function applySaleStock(
  tx: AppTransaction,
  input: {
    items: SaleStockItem[];
    transactionId: string;
    businessDate: BusinessDate;
    createdAt: string;
  },
): Result<void> {
  return applyStock(
    tx,
    input,
    'sale',
    'transaction',
    input.transactionId,
    'Penjualan',
  );
}

export function applyReturnStock(
  tx: AppTransaction,
  input: {
    items: ReturnStockItem[];
    returnId: string;
    businessDate: BusinessDate;
    createdAt: string;
  },
): Result<void> {
  return applyStock(tx, input, 'return', 'return', input.returnId, 'Retur penjualan');
}
