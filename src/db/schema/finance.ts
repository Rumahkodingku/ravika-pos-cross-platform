import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const expenseCategories = sqliteTable('expense_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
});

export const expenses = sqliteTable(
  'expenses',
  {
    id: text('id').primaryKey(),
    businessDate: text('business_date').notNull(),
    categoryId: text('category_id')
      .notNull()
      .references(() => expenseCategories.id, { onDelete: 'restrict' }),
    amount: integer('amount').notNull(),
    paymentMethod: text('payment_method', { enum: ['cash', 'non_cash'] }).notNull(),
    note: text('note'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
    deletedAt: text('deleted_at'),
  },
  (table) => [
    index('expenses_date_category_idx').on(table.businessDate, table.categoryId),
    index('expenses_payment_method_idx').on(table.paymentMethod),
    index('expenses_business_date_deleted_idx').on(table.businessDate, table.deletedAt),
    index('expenses_business_date_method_idx').on(
      table.businessDate,
      table.paymentMethod,
      table.deletedAt,
    ),
    check('expenses_amount_positive', sql`${table.amount} > 0`),
    check(
      'expenses_payment_method_valid',
      sql`${table.paymentMethod} IN ('cash', 'non_cash')`,
    ),
  ],
);

export const dailyCloses = sqliteTable(
  'daily_closes',
  {
    id: text('id').primaryKey(),
    businessDate: text('business_date').notNull(),
    openingCash: integer('opening_cash').notNull(),
    cashSales: integer('cash_sales').notNull(),
    nonCashSales: integer('non_cash_sales').notNull(),
    cashRefunds: integer('cash_refunds').notNull(),
    nonCashRefunds: integer('non_cash_refunds').notNull(),
    cashExpenses: integer('cash_expenses').notNull(),
    nonCashExpenses: integer('non_cash_expenses').notNull(),
    expectedCash: integer('expected_cash').notNull(),
    actualCash: integer('actual_cash').notNull(),
    difference: integer('difference').notNull(),
    note: text('note'),
    closedAt: text('closed_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('daily_closes_business_date_unique').on(table.businessDate),
    check('daily_closes_opening_cash_nonnegative', sql`${table.openingCash} >= 0`),
    check('daily_closes_cash_sales_nonnegative', sql`${table.cashSales} >= 0`),
    check('daily_closes_non_cash_sales_nonnegative', sql`${table.nonCashSales} >= 0`),
    check('daily_closes_cash_refunds_nonnegative', sql`${table.cashRefunds} >= 0`),
    check('daily_closes_non_cash_refunds_nonnegative', sql`${table.nonCashRefunds} >= 0`),
    check('daily_closes_cash_expenses_nonnegative', sql`${table.cashExpenses} >= 0`),
    check('daily_closes_non_cash_expenses_nonnegative', sql`${table.nonCashExpenses} >= 0`),
    check('daily_closes_expected_cash_nonnegative', sql`${table.expectedCash} >= 0`),
    check('daily_closes_actual_cash_nonnegative', sql`${table.actualCash} >= 0`),
    check(
      'daily_closes_difference_consistent',
      sql`${table.difference} = ${table.actualCash} - ${table.expectedCash}`,
    ),
  ],
);
