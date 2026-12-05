import { ConflictError, NotFoundError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps, Executor } from '@/db/types';
import {
  countExpensesForCategory,
  findExpenseById,
  insertExpense,
  listExpenses,
  softDeleteExpense,
  updateExpense as updateExpenseRow,
} from '../repositories/expense.repository';
import { findExpenseCategoryById } from '../repositories/expense-category.repository';
import { hasDailyClose } from '../repositories/daily-close.repository';
import { expenseCommandSchemaFor } from '../schemas/expense.schema';
import type { ExpenseCursor, ExpenseListFilters, ExpenseListRow } from '../types';

export type ExpenseInput = {
  businessDate: string;
  categoryId: string;
  amount: number;
  paymentMethod: 'cash' | 'non_cash';
  note: string | null;
};

function categoryMissing() {
  return err(
    new NotFoundError('EXPENSE_CATEGORY_NOT_FOUND', 'Kategori pengeluaran tidak ditemukan.'),
  );
}

export function listExpenseRows(
  db: Executor,
  filters: ExpenseListFilters,
  limit: number,
  cursor?: ExpenseCursor,
): ExpenseListRow[] {
  return listExpenses(db, filters, limit, cursor);
}

export function getExpenseRow(db: Executor, id: string): Result<ExpenseListRow> {
  const row = findExpenseById(db, id);
  if (!row) return err(new NotFoundError('EXPENSE_NOT_FOUND', 'Pengeluaran tidak ditemukan.'));
  return ok(row);
}

export function createExpense(deps: AppDeps, input: ExpenseInput): Result<{ id: string }> {
  const parsed = validateCommand(expenseCommandSchemaFor(deps.clock), input);
  if (!parsed.ok) return parsed;

  if (!findExpenseCategoryById(deps.db, parsed.value.categoryId)) return categoryMissing();

  const now = deps.clock.now().toISOString();
  const id = deps.ids.newId();

  return runInTransaction(deps.db, (tx) => {
    insertExpense(tx, {
      id,
      businessDate: parsed.value.businessDate,
      categoryId: parsed.value.categoryId,
      amount: parsed.value.amount,
      paymentMethod: parsed.value.paymentMethod,
      note: parsed.value.note,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
    touchDataChanged(tx, now);
    return ok({ id });
  });
}

export function updateExpense(
  deps: AppDeps,
  id: string,
  input: ExpenseInput,
): Result<void> {
  const existing = findExpenseById(deps.db, id);
  if (!existing) {
    return err(new NotFoundError('EXPENSE_NOT_FOUND', 'Pengeluaran tidak ditemukan.'));
  }

  const parsed = validateCommand(expenseCommandSchemaFor(deps.clock), input);
  if (!parsed.ok) return parsed;

  if (parsed.value.businessDate !== existing.businessDate) {
    if (
      hasDailyClose(deps.db, existing.businessDate) ||
      hasDailyClose(deps.db, parsed.value.businessDate)
    ) {
      return err(
        new ConflictError(
          'EXPENSE_DATE_LOCKED',
          'Tanggal sudah tercakup tutup buku dan tidak bisa diubah.',
        ),
      );
    }
  }

  if (!findExpenseCategoryById(deps.db, parsed.value.categoryId)) return categoryMissing();

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    updateExpenseRow(
      tx,
      id,
      {
        businessDate: parsed.value.businessDate,
        categoryId: parsed.value.categoryId,
        amount: parsed.value.amount,
        paymentMethod: parsed.value.paymentMethod,
        note: parsed.value.note,
      },
      now,
    );
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function deleteExpense(deps: AppDeps, id: string): Result<void> {
  if (!findExpenseById(deps.db, id)) {
    return err(new NotFoundError('EXPENSE_NOT_FOUND', 'Pengeluaran tidak ditemukan.'));
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    softDeleteExpense(tx, id, now);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function countCategoryUsage(db: Executor, categoryId: string): number {
  return countExpensesForCategory(db, categoryId);
}
