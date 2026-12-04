import { relations } from 'drizzle-orm';

import { categories, products } from './catalog';
import { expenseCategories, expenses } from './finance';
import { stockMovements } from './inventory';
import { returnItems, returns, transactionItems, transactions } from './sales';

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  transactionItems: many(transactionItems),
  returnItems: many(returnItems),
  stockMovements: many(stockMovements),
}));

export const transactionsRelations = relations(transactions, ({ many }) => ({
  items: many(transactionItems),
  returns: many(returns),
}));

export const transactionItemsRelations = relations(transactionItems, ({ one, many }) => ({
  transaction: one(transactions, {
    fields: [transactionItems.transactionId],
    references: [transactions.id],
  }),
  product: one(products, {
    fields: [transactionItems.productId],
    references: [products.id],
  }),
  returnItems: many(returnItems),
}));

export const returnsRelations = relations(returns, ({ one, many }) => ({
  transaction: one(transactions, {
    fields: [returns.transactionId],
    references: [transactions.id],
  }),
  items: many(returnItems),
}));

export const returnItemsRelations = relations(returnItems, ({ one }) => ({
  return: one(returns, {
    fields: [returnItems.returnId],
    references: [returns.id],
  }),
  transactionItem: one(transactionItems, {
    fields: [returnItems.transactionItemId],
    references: [transactionItems.id],
  }),
  product: one(products, {
    fields: [returnItems.productId],
    references: [products.id],
  }),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
}));

export const expenseCategoriesRelations = relations(expenseCategories, ({ many }) => ({
  expenses: many(expenses),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  category: one(expenseCategories, {
    fields: [expenses.categoryId],
    references: [expenseCategories.id],
  }),
}));
