import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { products } from './catalog';

export const transactions = sqliteTable(
  'transactions',
  {
    id: text('id').primaryKey(),
    number: text('number').notNull(),
    businessDate: text('business_date').notNull(),
    createdAt: text('created_at').notNull(),
    subtotal: integer('subtotal').notNull(),
    discountType: text('discount_type', { enum: ['nominal', 'percent'] }),
    discountValue: integer('discount_value').notNull().default(0),
    discountAmount: integer('discount_amount').notNull().default(0),
    total: integer('total').notNull(),
    paymentMethod: text('payment_method', { enum: ['cash', 'qris', 'transfer'] }).notNull(),
    cashReceived: integer('cash_received'),
    changeAmount: integer('change_amount').notNull().default(0),
    costTotal: integer('cost_total').notNull().default(0),
    status: text('status', {
      enum: ['paid', 'partially_returned', 'fully_returned'],
    })
      .notNull()
      .default('paid'),
    itemCount: integer('item_count').notNull().default(0),
  },
  (table) => [
    uniqueIndex('transactions_number_unique').on(table.number),
    index('transactions_date_created_idx').on(table.businessDate, table.createdAt),
    index('transactions_business_date_payment_idx').on(
      table.businessDate,
      table.paymentMethod,
    ),
    index('transactions_payment_method_idx').on(table.paymentMethod),
    index('transactions_status_idx').on(table.status),
    check('transactions_subtotal_nonnegative', sql`${table.subtotal} >= 0`),
    check('transactions_discount_value_nonnegative', sql`${table.discountValue} >= 0`),
    check('transactions_discount_amount_nonnegative', sql`${table.discountAmount} >= 0`),
    check('transactions_total_nonnegative', sql`${table.total} >= 0`),
    check('transactions_total_consistent', sql`${table.total} = ${table.subtotal} - ${table.discountAmount}`),
    check(
      'transactions_cash_sufficient',
      sql`${table.cashReceived} IS NULL OR ${table.cashReceived} >= ${table.total}`,
    ),
    check('transactions_change_nonnegative', sql`${table.changeAmount} >= 0`),
    check('transactions_cost_total_nonnegative', sql`${table.costTotal} >= 0`),
    check('transactions_item_count_nonnegative', sql`${table.itemCount} >= 0`),
    check(
      'transactions_discount_type_valid',
      sql`${table.discountType} IS NULL OR ${table.discountType} IN ('nominal', 'percent')`,
    ),
    check(
      'transactions_payment_method_valid',
      sql`${table.paymentMethod} IN ('cash', 'qris', 'transfer')`,
    ),
    check(
      'transactions_status_valid',
      sql`${table.status} IN ('paid', 'partially_returned', 'fully_returned')`,
    ),
  ],
);

export const transactionItems = sqliteTable(
  'transaction_items',
  {
    id: text('id').primaryKey(),
    transactionId: text('transaction_id')
      .notNull()
      .references(() => transactions.id, { onDelete: 'restrict' }),
    productId: text('product_id').references(() => products.id, { onDelete: 'restrict' }),
    productName: text('product_name').notNull(),
    sku: text('sku'),
    unit: text('unit').notNull(),
    qtyMilli: integer('qty_milli').notNull(),
    unitPrice: integer('unit_price').notNull(),
    lineSubtotal: integer('line_subtotal').notNull(),
    discountShare: integer('discount_share').notNull().default(0),
    lineTotal: integer('line_total').notNull(),
    unitCost: integer('unit_cost').notNull(),
    lineCost: integer('line_cost').notNull(),
    returnedQtyMilli: integer('returned_qty_milli').notNull().default(0),
    refundedAmount: integer('refunded_amount').notNull().default(0),
    refundedCost: integer('refunded_cost').notNull().default(0),
  },
  (table) => [
    index('transaction_items_transaction_idx').on(table.transactionId),
    index('transaction_items_product_idx').on(table.productId),
    check('transaction_items_qty_positive', sql`${table.qtyMilli} > 0`),
    check('transaction_items_unit_price_nonnegative', sql`${table.unitPrice} >= 0`),
    check('transaction_items_line_subtotal_nonnegative', sql`${table.lineSubtotal} >= 0`),
    check('transaction_items_discount_share_nonnegative', sql`${table.discountShare} >= 0`),
    check('transaction_items_discount_share_valid', sql`${table.discountShare} <= ${table.lineSubtotal}`),
    check('transaction_items_line_total_nonnegative', sql`${table.lineTotal} >= 0`),
    check(
      'transaction_items_line_total_consistent',
      sql`${table.lineTotal} = ${table.lineSubtotal} - ${table.discountShare}`,
    ),
    check('transaction_items_unit_cost_nonnegative', sql`${table.unitCost} >= 0`),
    check('transaction_items_line_cost_nonnegative', sql`${table.lineCost} >= 0`),
    check(
      'transaction_items_returned_qty_valid',
      sql`${table.returnedQtyMilli} >= 0 AND ${table.returnedQtyMilli} <= ${table.qtyMilli}`,
    ),
    check(
      'transaction_items_refunded_amount_valid',
      sql`${table.refundedAmount} >= 0 AND ${table.refundedAmount} <= ${table.lineTotal}`,
    ),
    check(
      'transaction_items_refunded_cost_valid',
      sql`${table.refundedCost} >= 0 AND ${table.refundedCost} <= ${table.lineCost}`,
    ),
  ],
);

export const returns = sqliteTable(
  'returns',
  {
    id: text('id').primaryKey(),
    number: text('number').notNull(),
    transactionId: text('transaction_id')
      .notNull()
      .references(() => transactions.id, { onDelete: 'restrict' }),
    businessDate: text('business_date').notNull(),
    createdAt: text('created_at').notNull(),
    refundMethod: text('refund_method', { enum: ['cash', 'qris', 'transfer'] }).notNull(),
    totalRefund: integer('total_refund').notNull(),
    totalCostRefund: integer('total_cost_refund').notNull(),
    reason: text('reason'),
    note: text('note'),
  },
  (table) => [
    uniqueIndex('returns_number_unique').on(table.number),
    index('returns_transaction_idx').on(table.transactionId),
    index('returns_business_date_idx').on(table.businessDate),
    check('returns_total_refund_nonnegative', sql`${table.totalRefund} >= 0`),
    check('returns_total_cost_refund_nonnegative', sql`${table.totalCostRefund} >= 0`),
    check(
      'returns_refund_method_valid',
      sql`${table.refundMethod} IN ('cash', 'qris', 'transfer')`,
    ),
  ],
);

export const returnItems = sqliteTable(
  'return_items',
  {
    id: text('id').primaryKey(),
    returnId: text('return_id')
      .notNull()
      .references(() => returns.id, { onDelete: 'restrict' }),
    transactionItemId: text('transaction_item_id')
      .notNull()
      .references(() => transactionItems.id, { onDelete: 'restrict' }),
    productId: text('product_id').references(() => products.id, { onDelete: 'restrict' }),
    qtyMilli: integer('qty_milli').notNull(),
    refundAmount: integer('refund_amount').notNull(),
    costRefund: integer('cost_refund').notNull(),
  },
  (table) => [
    index('return_items_return_idx').on(table.returnId),
    index('return_items_transaction_item_idx').on(table.transactionItemId),
    index('return_items_product_idx').on(table.productId),
    check('return_items_qty_positive', sql`${table.qtyMilli} > 0`),
    check('return_items_refund_amount_nonnegative', sql`${table.refundAmount} >= 0`),
    check('return_items_cost_refund_nonnegative', sql`${table.costRefund} >= 0`),
  ],
);
