import { desc, eq, like, sql } from 'drizzle-orm';

import type { BusinessDate } from '@/core/domain/date';
import { dateKeyFromBusinessDate } from '@/core/domain/date';
import {
  returnItems,
  returns,
  transactionItems,
  transactions,
} from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import { formatDocumentNumber, nextSequenceFromNumber } from '../domain/document-number';
import type { ReturnableItem } from '../domain/return';
import type { PaymentMethod, ReturnDetail, ReturnSummary, TransactionStatus } from '../types';

export type TransactionForReturn = {
  id: string;
  number: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  items: (ReturnableItem & {
    productName: string;
    unit: string;
  })[];
};

export function findTransactionForReturn(
  tx: AppTransaction,
  transactionId: string,
): TransactionForReturn | null {
  const transaction = tx
    .select({
      id: transactions.id,
      number: transactions.number,
      paymentMethod: transactions.paymentMethod,
      status: transactions.status,
    })
    .from(transactions)
    .where(eq(transactions.id, transactionId))
    .get();

  if (!transaction) return null;

  const items = tx
    .select({
      transactionItemId: transactionItems.id,
      productId: transactionItems.productId,
      productName: transactionItems.productName,
      unit: transactionItems.unit,
      qtyMilli: transactionItems.qtyMilli,
      lineTotal: transactionItems.lineTotal,
      lineCost: transactionItems.lineCost,
      returnedQtyMilli: transactionItems.returnedQtyMilli,
      refundedAmount: transactionItems.refundedAmount,
      refundedCost: transactionItems.refundedCost,
    })
    .from(transactionItems)
    .where(eq(transactionItems.transactionId, transactionId))
    .all();

  return {
    ...transaction,
    items,
  } as TransactionForReturn;
}

export function nextReturnNumber(tx: AppTransaction, businessDate: BusinessDate): string {
  const dateKey = dateKeyFromBusinessDate(businessDate);
  const prefix = `RET-${dateKey}-`;
  const last = tx
    .select({ number: returns.number })
    .from(returns)
    .where(like(returns.number, `${prefix}%`))
    .orderBy(sql`length(${returns.number}) DESC`, desc(returns.number))
    .limit(1)
    .get();

  const sequence = nextSequenceFromNumber(last?.number ?? null, 'RET', dateKey);
  return formatDocumentNumber('RET', dateKey, sequence);
}

export function insertReturn(tx: AppTransaction, row: typeof returns.$inferInsert): void {
  tx.insert(returns).values(row).run();
}

export function insertReturnItems(
  tx: AppTransaction,
  rows: (typeof returnItems.$inferInsert)[],
): void {
  if (rows.length === 0) return;
  tx.insert(returnItems).values(rows).run();
}

export function incrementTransactionItemReturns(
  tx: AppTransaction,
  itemId: string,
  qtyMilli: number,
  refund: number,
  costRefund: number,
): void {
  tx.update(transactionItems)
    .set({
      returnedQtyMilli: sql`${transactionItems.returnedQtyMilli} + ${qtyMilli}`,
      refundedAmount: sql`${transactionItems.refundedAmount} + ${refund}`,
      refundedCost: sql`${transactionItems.refundedCost} + ${costRefund}`,
    })
    .where(eq(transactionItems.id, itemId))
    .run();
}

export function updateTransactionStatus(
  tx: AppTransaction,
  transactionId: string,
  status: TransactionStatus,
): void {
  tx.update(transactions)
    .set({ status })
    .where(eq(transactions.id, transactionId))
    .run();
}

export function listReturnsByTransaction(
  db: Executor,
  transactionId: string,
): ReturnSummary[] {
  return db
    .select({
      id: returns.id,
      number: returns.number,
      businessDate: returns.businessDate,
      createdAt: returns.createdAt,
      totalRefund: returns.totalRefund,
      refundMethod: returns.refundMethod,
    })
    .from(returns)
    .where(eq(returns.transactionId, transactionId))
    .orderBy(desc(returns.createdAt), desc(returns.id))
    .all() as ReturnSummary[];
}

export function findReturnDetail(db: Executor, returnId: string): ReturnDetail | null {
  const ret = db
    .select({
      id: returns.id,
      number: returns.number,
      transactionId: returns.transactionId,
      transactionNumber: transactions.number,
      businessDate: returns.businessDate,
      createdAt: returns.createdAt,
      refundMethod: returns.refundMethod,
      totalRefund: returns.totalRefund,
      reason: returns.reason,
    })
    .from(returns)
    .innerJoin(transactions, eq(returns.transactionId, transactions.id))
    .where(eq(returns.id, returnId))
    .get();

  if (!ret) return null;

  const items = db
    .select({
      id: returnItems.id,
      transactionItemId: returnItems.transactionItemId,
      productId: returnItems.productId,
      productName: transactionItems.productName,
      unit: transactionItems.unit,
      qtyMilli: returnItems.qtyMilli,
      refundAmount: returnItems.refundAmount,
    })
    .from(returnItems)
    .innerJoin(transactionItems, eq(returnItems.transactionItemId, transactionItems.id))
    .where(eq(returnItems.returnId, returnId))
    .orderBy(sql`${returnItems}.rowid`)
    .all();

  return { ...ret, items };
}
