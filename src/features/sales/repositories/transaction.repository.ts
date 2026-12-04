import { and, desc, eq, gte, inArray, like, lte, sql } from 'drizzle-orm';

import type { BusinessDate } from '@/core/domain/date';
import { dateKeyFromBusinessDate } from '@/core/domain/date';
import { products, returns, transactionItems, transactions } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import { formatDocumentNumber, nextSequenceFromNumber } from '../domain/document-number';
import type {
  PaymentMethod,
  ReturnSummary,
  TransactionCursor,
  TransactionDetail,
  TransactionListRow,
  TransactionStatus,
} from '../types';

export type CheckoutProduct = {
  id: string;
  name: string;
  sku: string | null;
  unit: string;
  costPrice: number;
  trackStock: boolean;
  stockMilli: number;
  isActive: boolean;
};

export type ResolvedTransactionFilters = {
  search: string;
  from: string | null;
  to: string;
  paymentMethod: PaymentMethod | 'all';
  status: TransactionStatus | 'all';
};

function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, '\\$&');
}

export function findProductsForCheckout(
  tx: AppTransaction,
  productIds: string[],
): CheckoutProduct[] {
  if (productIds.length === 0) return [];
  return tx
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      unit: products.unit,
      costPrice: products.costPrice,
      trackStock: products.trackStock,
      stockMilli: products.stockMilli,
      isActive: products.isActive,
    })
    .from(products)
    .where(inArray(products.id, productIds))
    .all();
}

export function nextTransactionNumber(tx: AppTransaction, businessDate: BusinessDate): string {
  const dateKey = dateKeyFromBusinessDate(businessDate);
  const prefix = `TRX-${dateKey}-`;
  const last = tx
    .select({ number: transactions.number })
    .from(transactions)
    .where(like(transactions.number, `${prefix}%`))
    .orderBy(sql`length(${transactions.number}) DESC`, desc(transactions.number))
    .limit(1)
    .get();

  const sequence = nextSequenceFromNumber(last?.number ?? null, 'TRX', dateKey);
  return formatDocumentNumber('TRX', dateKey, sequence);
}

export function insertTransaction(
  tx: AppTransaction,
  row: typeof transactions.$inferInsert,
): void {
  tx.insert(transactions).values(row).run();
}

export function insertTransactionItems(
  tx: AppTransaction,
  rows: (typeof transactionItems.$inferInsert)[],
): void {
  if (rows.length === 0) return;
  tx.insert(transactionItems).values(rows).run();
}

export function listTransactions(
  db: Executor,
  filters: ResolvedTransactionFilters,
  limit: number,
  cursor?: TransactionCursor,
): TransactionListRow[] {
  const conditions = [
    gte(transactions.businessDate, filters.from ?? filters.to),
    lte(transactions.businessDate, filters.to),
  ];

  if (filters.from === null) {
    conditions[0] = lte(transactions.businessDate, filters.to);
  }

  if (filters.paymentMethod !== 'all') {
    conditions.push(eq(transactions.paymentMethod, filters.paymentMethod));
  }
  if (filters.status !== 'all') {
    conditions.push(eq(transactions.status, filters.status));
  }

  const term = filters.search.trim();
  if (term) {
    const pattern = `%${escapeLike(term)}%`;
    conditions.push(sql`${transactions.number} LIKE ${pattern} ESCAPE '\\'`);
  }

  if (cursor) {
    conditions.push(
      sql`(${transactions.createdAt} < ${cursor.createdAt} OR (${transactions.createdAt} = ${cursor.createdAt} AND ${transactions.id} < ${cursor.id}))`,
    );
  }

  return db
    .select({
      id: transactions.id,
      number: transactions.number,
      businessDate: transactions.businessDate,
      createdAt: transactions.createdAt,
      total: transactions.total,
      paymentMethod: transactions.paymentMethod,
      status: transactions.status,
      itemCount: transactions.itemCount,
    })
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.createdAt), desc(transactions.id))
    .limit(limit)
    .all() as TransactionListRow[];
}

export function findTransactionDetail(
  db: Executor,
  transactionId: string,
): TransactionDetail | null {
  const transaction = db
    .select()
    .from(transactions)
    .where(eq(transactions.id, transactionId))
    .get();

  if (!transaction) return null;

  const items = db
    .select({
      id: transactionItems.id,
      productId: transactionItems.productId,
      productName: transactionItems.productName,
      sku: transactionItems.sku,
      unit: transactionItems.unit,
      qtyMilli: transactionItems.qtyMilli,
      unitPrice: transactionItems.unitPrice,
      lineSubtotal: transactionItems.lineSubtotal,
      discountShare: transactionItems.discountShare,
      lineTotal: transactionItems.lineTotal,
      returnedQtyMilli: transactionItems.returnedQtyMilli,
      refundedAmount: transactionItems.refundedAmount,
    })
    .from(transactionItems)
    .where(eq(transactionItems.transactionId, transactionId))
    .orderBy(sql`${transactionItems}.rowid`)
    .all();

  const returnRows: ReturnSummary[] = db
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

  return {
    id: transaction.id,
    number: transaction.number,
    businessDate: transaction.businessDate,
    createdAt: transaction.createdAt,
    subtotal: transaction.subtotal,
    discountType: transaction.discountType,
    discountValue: transaction.discountValue,
    discountAmount: transaction.discountAmount,
    total: transaction.total,
    paymentMethod: transaction.paymentMethod,
    cashReceived: transaction.cashReceived,
    changeAmount: transaction.changeAmount,
    status: transaction.status,
    itemCount: transaction.itemCount,
    items,
    returns: returnRows,
  };
}
