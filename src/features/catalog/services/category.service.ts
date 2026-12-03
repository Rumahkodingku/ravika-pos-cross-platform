import { z } from 'zod';

import { ConflictError, NotFoundError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import {
  countProductsInCategory,
  deleteCategory,
  findCategoryById,
  findCategoryByName,
  insertCategory,
  listCategoriesWithCount,
  updateCategory,
} from '../repositories/category.repository';
import type { CategoryRow } from '../repositories/category.repository';

const categoryCommandSchema = z.object({
  name: z.string().trim().min(1, 'Nama kategori wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
});

export type CategoryInput = z.infer<typeof categoryCommandSchema>;

export function listCategories(db: AppDeps['db'], limit = 100): CategoryRow[] {
  return listCategoriesWithCount(db, limit);
}

export function createCategory(deps: AppDeps, input: CategoryInput): Result<{ id: string }> {
  const parsed = validateCommand(categoryCommandSchema, input);
  if (!parsed.ok) return parsed;

  if (findCategoryByName(deps.db, parsed.value.name)) {
    return err(new ConflictError('CATEGORY_DUPLICATE', 'Nama kategori sudah dipakai.'));
  }

  const now = deps.clock.now().toISOString();
  const id = deps.ids.newId();

  return runInTransaction(deps.db, (tx) => {
    insertCategory(tx, { id, name: parsed.value.name, createdAt: now, updatedAt: now });
    touchDataChanged(tx, now);
    return ok({ id });
  });
}

export function updateCategoryCommand(
  deps: AppDeps,
  id: string,
  input: CategoryInput,
): Result<void> {
  const parsed = validateCommand(categoryCommandSchema, input);
  if (!parsed.ok) return parsed;

  if (!findCategoryById(deps.db, id)) {
    return err(new NotFoundError('CATEGORY_NOT_FOUND', 'Kategori tidak ditemukan.'));
  }

  const duplicate = findCategoryByName(deps.db, parsed.value.name);
  if (duplicate && duplicate.id !== id) {
    return err(new ConflictError('CATEGORY_DUPLICATE', 'Nama kategori sudah dipakai.'));
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    updateCategory(tx, id, parsed.value.name, now);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export { updateCategoryCommand as updateCategory };

export function deleteCategoryCommand(deps: AppDeps, id: string): Result<void> {
  if (!findCategoryById(deps.db, id)) {
    return err(new NotFoundError('CATEGORY_NOT_FOUND', 'Kategori tidak ditemukan.'));
  }

  if (countProductsInCategory(deps.db, id) > 0) {
    return err(new ConflictError('CATEGORY_IN_USE', 'Kategori masih dipakai produk.'));
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    deleteCategory(tx, id);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export { deleteCategoryCommand as deleteCategory };
