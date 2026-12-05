import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { products } from './catalog';

export const stockMovements = sqliteTable(
  'stock_movements',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'restrict' }),
    type: text('type', {
      enum: ['sale', 'return', 'adjustment_in', 'adjustment_out', 'initial'],
    }).notNull(),
    qtyChangeMilli: integer('qty_change_milli').notNull(),
    stockBeforeMilli: integer('stock_before_milli').notNull(),
    stockAfterMilli: integer('stock_after_milli').notNull(),
    referenceType: text('reference_type', {
      enum: ['transaction', 'return', 'adjustment'],
    }),
    referenceId: text('reference_id'),
    reason: text('reason'),
    note: text('note'),
    businessDate: text('business_date').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('stock_movements_product_created_idx').on(table.productId, table.createdAt),
    index('stock_movements_date_type_idx').on(table.businessDate, table.type),
    index('stock_movements_business_date_product_idx').on(
      table.businessDate,
      table.productId,
    ),
    check(
      'stock_movements_balance',
      sql`${table.stockAfterMilli} = ${table.stockBeforeMilli} + ${table.qtyChangeMilli}`,
    ),
    check(
      'stock_movements_type_valid',
      sql`${table.type} IN ('sale', 'return', 'adjustment_in', 'adjustment_out', 'initial')`,
    ),
    check(
      'stock_movements_reference_type_valid',
      sql`${table.referenceType} IS NULL OR ${table.referenceType} IN ('transaction', 'return', 'adjustment')`,
    ),
  ],
);
