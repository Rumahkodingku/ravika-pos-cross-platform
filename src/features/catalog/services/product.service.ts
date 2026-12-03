import { z } from 'zod';

import { ConflictError, NotFoundError, ValidationError } from '@/core/domain/errors';
import { nowBusinessDate } from '@/core/domain/date';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDatabase, AppDeps } from '@/db/types';
import { normalizeSku } from '../domain/sku';
import { findCategoryById } from '../repositories/category.repository';
import {
  countProductHistory,
  deleteProduct,
  findProductById,
  findProductBySku,
  insertProduct,
  listProducts,
  setProductActive,
  updateProduct,
} from '../repositories/product.repository';
import { countNonInitialMovements, deleteInitialMovements, insertStockMovement } from '@/features/inventory/repositories/stock.repository';
import type { ProductFilters, ProductListRow } from '../types';

const productCommandSchema = z.object({
  name: z.string().trim().min(1, 'Nama produk wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
  sku: z
    .string()
    .trim()
    .max(50, 'SKU maksimal 50 karakter.')
    .nullable()
    .transform((value) => normalizeSku(value)),
  categoryId: z.string().nullable(),
  sellPrice: z.number().int('Harga harus bilangan bulat.').min(0, 'Harga tidak boleh negatif.'),
  costPrice: z.number().int('Modal harus bilangan bulat.').min(0, 'Modal tidak boleh negatif.'),
  unit: z.string().trim().min(1, 'Satuan wajib diisi.').max(20, 'Satuan maksimal 20 karakter.'),
  trackStock: z.boolean(),
  stockMilli: z.number().int().min(0, 'Stok tidak boleh negatif.'),
  minStockMilli: z.number().int().min(0, 'Stok minimum tidak boleh negatif.'),
  isFavorite: z.boolean(),
  isActive: z.boolean(),
});

export type ProductInput = z.infer<typeof productCommandSchema>;

function validateCategory(db: AppDatabase, categoryId: string | null): Result<void, ValidationError> {
  if (!categoryId) return ok(undefined);
  if (!findCategoryById(db, categoryId)) {
    return err(new ValidationError({ categoryId: 'Kategori tidak ditemukan.' }));
  }
  return ok(undefined);
}

export function createProduct(deps: AppDeps, input: ProductInput): Result<{ id: string }> {
  const parsed = validateCommand(productCommandSchema, input);
  if (!parsed.ok) return parsed;

  const category = validateCategory(deps.db, parsed.value.categoryId);
  if (!category.ok) return category;

  if (parsed.value.sku && findProductBySku(deps.db, parsed.value.sku)) {
    return err(new ConflictError('SKU_DUPLICATE', 'SKU sudah dipakai produk lain.'));
  }

  const now = deps.clock.now().toISOString();
  const id = deps.ids.newId();
  const product = parsed.value;

  return runInTransaction(deps.db, (tx) => {
    insertProduct(tx, { id, ...product, createdAt: now, updatedAt: now });

    if (product.trackStock && product.stockMilli > 0) {
      insertStockMovement(tx, {
        id: deps.ids.newId(),
        productId: id,
        type: 'initial',
        qtyChangeMilli: product.stockMilli,
        stockBeforeMilli: 0,
        stockAfterMilli: product.stockMilli,
        referenceType: null,
        referenceId: null,
        reason: 'Stok awal',
        note: null,
        businessDate: nowBusinessDate(deps.clock),
        createdAt: now,
      });
    }

    touchDataChanged(tx, now);
    return ok({ id });
  });
}

export function updateProductCommand(
  deps: AppDeps,
  id: string,
  input: ProductInput,
): Result<{ id: string }> {
  const parsed = validateCommand(productCommandSchema, input);
  if (!parsed.ok) return parsed;

  const existing = findProductById(deps.db, id);
  if (!existing) return err(new NotFoundError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));

  const category = validateCategory(deps.db, parsed.value.categoryId);
  if (!category.ok) return category;

  if (parsed.value.sku) {
    const duplicate = findProductBySku(deps.db, parsed.value.sku);
    if (duplicate && duplicate.id !== id) {
      return err(new ConflictError('SKU_DUPLICATE', 'SKU sudah dipakai produk lain.'));
    }
  }

  const now = deps.clock.now().toISOString();
  const { stockMilli: _stockMilli, ...fields } = parsed.value;

  return runInTransaction(deps.db, (tx) => {
    updateProduct(tx, id, fields, now);
    touchDataChanged(tx, now);
    return ok({ id });
  });
}

export { updateProductCommand as updateProduct };

export function setProductActiveCommand(
  deps: AppDeps,
  id: string,
  isActive: boolean,
): Result<void> {
  const existing = findProductById(deps.db, id);
  if (!existing) return err(new NotFoundError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    setProductActive(tx, id, isActive, now);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export { setProductActiveCommand as setProductActive };

export function canDeleteProduct(db: AppDatabase, id: string): boolean {
  if (!findProductById(db, id)) return false;
  const history = countProductHistory(db, id);
  return history.transactions === 0 && history.returns === 0 && countNonInitialMovements(db, id) === 0;
}

export function deleteProductCommand(deps: AppDeps, id: string): Result<void> {
  const existing = findProductById(deps.db, id);
  if (!existing) return err(new NotFoundError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));

  const history = countProductHistory(deps.db, id);
  if (history.transactions > 0 || history.returns > 0 || countNonInitialMovements(deps.db, id) > 0) {
    return err(new ConflictError('PRODUCT_IN_USE', 'Produk sudah punya riwayat.'));
  }

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    deleteInitialMovements(tx, id);
    deleteProduct(tx, id);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export { deleteProductCommand as deleteProduct };

export function listProductRows(
  db: AppDatabase,
  filters: ProductFilters,
  limit: number,
  offset = 0,
): ProductListRow[] {
  return listProducts(db, filters, limit, offset);
}

export function getProduct(db: AppDatabase, id: string): ProductListRow | null {
  return findProductById(db, id);
}

