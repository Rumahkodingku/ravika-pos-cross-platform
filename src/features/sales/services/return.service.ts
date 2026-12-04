import { AppError, ValidationError } from '@/core/domain/errors';
import { nowBusinessDate } from '@/core/domain/date';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import { applyReturnStock } from '@/features/inventory/services/sales-stock.service';
import {
  calculateReturnCost,
  calculateReturnRefund,
  type ReturnableItem,
} from '../domain/return';
import {
  findTransactionForReturn,
  incrementTransactionItemReturns,
  insertReturn,
  insertReturnItems,
  nextReturnNumber,
  updateTransactionStatus,
} from '../repositories/return.repository';
import { returnCommandSchema } from '../schemas/return.schema';
import type { TransactionStatus } from '../types';

export type ReturnInput = {
  transactionId: string;
  items: { transactionItemId: string; qtyMilli: number }[];
  reason: string | null;
};

export type ReturnResult = {
  returnId: string;
  number: string;
  totalRefund: number;
};

export function createReturn(deps: AppDeps, input: ReturnInput): Result<ReturnResult> {
  const parsed = validateCommand(returnCommandSchema, input);
  if (!parsed.ok) return parsed;

  if (parsed.value.items.length === 0) {
    return err(new ValidationError({ items: 'Pilih minimal satu item untuk diretur.' }));
  }

  const duplicate = new Set<string>();
  for (const item of parsed.value.items) {
    if (duplicate.has(item.transactionItemId)) {
      return err(new ValidationError({ items: 'Item retur tidak boleh duplikat.' }));
    }
    duplicate.add(item.transactionItemId);
  }

  const now = deps.clock.now().toISOString();
  const businessDate = nowBusinessDate(deps.clock);

  return runInTransaction(deps.db, (tx) => {
    const transaction = findTransactionForReturn(tx, parsed.value.transactionId);
    if (!transaction) {
      return err(new AppError('TRANSACTION_NOT_FOUND', 'Transaksi tidak ditemukan.'));
    }
    if (transaction.status === 'fully_returned') {
      return err(new AppError('RETURN_ALREADY_COMPLETE', 'Transaksi sudah diretur penuh.'));
    }

    const itemMap = new Map(transaction.items.map((item) => [item.transactionItemId, item]));
    const returnId = deps.ids.newId();
    const number = nextReturnNumber(tx, businessDate);
    const reason = parsed.value.reason ? parsed.value.reason.trim() || null : null;

    const rows = [];
    const stockItems = [];
    const returnedByItem = new Map<string, number>();
    let totalRefund = 0;
    let totalCostRefund = 0;

    for (const inputItem of parsed.value.items) {
      const item = itemMap.get(inputItem.transactionItemId);
      if (!item) {
        return err(new ValidationError({ items: 'Item bukan milik transaksi ini.' }));
      }

      const refund = calculateReturnRefund(item as ReturnableItem, inputItem.qtyMilli);
      if (!refund.ok) return refund;

      const cost = calculateReturnCost(item as ReturnableItem, inputItem.qtyMilli);
      if (!cost.ok) return cost;

      rows.push({
        id: deps.ids.newId(),
        returnId,
        transactionItemId: inputItem.transactionItemId,
        productId: item.productId,
        qtyMilli: inputItem.qtyMilli,
        refundAmount: refund.value,
        costRefund: cost.value,
      });

      if (item.productId) {
        stockItems.push({
          productId: item.productId,
          qtyMilli: inputItem.qtyMilli,
          movementId: deps.ids.newId(),
        });
      }

      returnedByItem.set(inputItem.transactionItemId, inputItem.qtyMilli);
      totalRefund += refund.value;
      totalCostRefund += cost.value;
    }

    insertReturn(tx, {
      id: returnId,
      number,
      transactionId: transaction.id,
      businessDate,
      createdAt: now,
      refundMethod: transaction.paymentMethod,
      totalRefund,
      totalCostRefund,
      reason,
      note: null,
    });

    insertReturnItems(tx, rows);

    for (const row of rows) {
      incrementTransactionItemReturns(
        tx,
        row.transactionItemId,
        row.qtyMilli,
        row.refundAmount,
        row.costRefund,
      );
    }

    const stock = applyReturnStock(tx, {
      items: stockItems,
      returnId,
      businessDate,
      createdAt: now,
    });
    if (!stock.ok) return stock;

    const fullyReturned = transaction.items.every((item) => {
      const returnedNow = item.returnedQtyMilli + (returnedByItem.get(item.transactionItemId) ?? 0);
      return returnedNow >= item.qtyMilli;
    });

    const status: TransactionStatus = fullyReturned ? 'fully_returned' : 'partially_returned';
    updateTransactionStatus(tx, transaction.id, status);
    touchDataChanged(tx, now);

    return ok({ returnId, number, totalRefund });
  });
}
