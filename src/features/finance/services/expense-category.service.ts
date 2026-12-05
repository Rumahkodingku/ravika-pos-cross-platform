import { ConflictError, NotFoundError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import {
  countExpensesForCategory,
} from '../repositories/expense.repository';
import {
  deleteExpenseCategory as deleteExpenseCategoryRow,
  findExpenseCategoryById,
  findExpenseCategoryByName,
  insertExpenseCategory,
  listExpenseCategoriesWithUsage,
  updateExpenseCategory,
} from '../repositories/expense-category.repository';
import { expenseCategoryCommandSchema } from '../schemas/expense-category.schema';
import type { ExpenseCategoryCommand } from '../schemas/expense-category.schema';
import type { ExpenseCategoryUsage } from '../types';

export type ExpenseCategoryInput = ExpenseCategoryCommand;

export function listExpenseCategoryRows(db: AppDeps['db']): ExpenseCategoryUsage[] {
  return listExpenseCategoriesWithUsage(db);
}

export function createExpenseCategory(
  deps: AppDeps,
  input: ExpenseCategoryInput,
): Result<{ id: string }> {
  const parsed = validateCommand(expenseCategoryCommandSchema, input);
  if (!parsed.ok) return parsed;

  if (findExpenseCategoryByName(deps.db, parsed.value.name)) {
    return err(new ConflictError('EXPENSE_CATEGORY_DUPLICATE', 'Nama kategori sudah dipakai.'));
  }

  const id = deps.ids.newId();
  const now = deps.clock.now().toISOString();

  return runInTransaction(deps.db, (tx) => {
    insertExpenseCategory(tx, { id, name: parsed.value.name, isDefault: false });
    touchDataChanged(tx, now);
    return ok({ id });
  });
}

export function renameExpenseCategory(
  deps: AppDeps,
  id: string,
  input: ExpenseCategoryInput,
): Result<void> {
  const parsed = validateCommand(expenseCategoryCommandSchema, input);
  if (!parsed.ok) return parsed;

  if (!findExpenseCategoryById(deps.db, id)) {
    return err(new NotFoundError('EXPENSE_CATEGORY_NOT_FOUND', 'Kategori tidak ditemukan.'));
  }

  const duplicate = findExpenseCategoryByName(deps.db, parsed.value.name);
  if (duplicate && duplicate.id !== id) {
    return err(new ConflictError('EXPENSE_CATEGORY_DUPLICATE', 'Nama kategori sudah dipakai.'));
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    updateExpenseCategory(tx, id, parsed.value.name);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function deleteExpenseCategory(deps: AppDeps, id: string): Result<void> {
  const category = findExpenseCategoryById(deps.db, id);
  if (!category) {
    return err(new NotFoundError('EXPENSE_CATEGORY_NOT_FOUND', 'Kategori tidak ditemukan.'));
  }
  if (category.isDefault) {
    return err(
      new ConflictError('EXPENSE_CATEGORY_DEFAULT', 'Kategori default tidak bisa dihapus.'),
    );
  }
  if (countExpensesForCategory(deps.db, id) > 0) {
    return err(
      new ConflictError(
        'EXPENSE_CATEGORY_IN_USE',
        'Kategori masih dipakai pengeluaran, termasuk yang sudah dihapus.',
      ),
    );
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    deleteExpenseCategoryRow(tx, id);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}
