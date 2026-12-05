import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const products = sqliteTable(
  'products',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    sku: text('sku'),
    categoryId: text('category_id').references(() => categories.id, { onDelete: 'restrict' }),
    sellPrice: integer('sell_price').notNull(),
    costPrice: integer('cost_price').notNull().default(0),
    unit: text('unit').notNull().default('pcs'),
    trackStock: integer('track_stock', { mode: 'boolean' }).notNull().default(true),
    stockMilli: integer('stock_milli').notNull().default(0),
    minStockMilli: integer('min_stock_milli').notNull().default(0),
    isFavorite: integer('is_favorite', { mode: 'boolean' }).notNull().default(false),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('products_name_idx').on(table.name),
    index('products_category_idx').on(table.categoryId),
    index('products_active_favorite_idx').on(table.isActive, table.isFavorite),
    index('products_created_at_idx').on(table.createdAt),
    check('products_sell_price_nonnegative', sql`${table.sellPrice} >= 0`),
    check('products_cost_price_nonnegative', sql`${table.costPrice} >= 0`),
    check('products_min_stock_nonnegative', sql`${table.minStockMilli} >= 0`),
  ],
);
