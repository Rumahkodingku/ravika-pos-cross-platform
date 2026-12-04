import { AppError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import type { AppDatabase, AppTransaction } from './types';

class RollbackError extends Error {
  constructor(readonly appError: AppError) {
    super(appError.code);
  }
}

export function runInTransaction<T>(
  db: AppDatabase,
  fn: (tx: AppTransaction) => Result<T>,
): Result<T> {
  try {
    const value = db.transaction((tx) => {
      const result = fn(tx);
      if (!result.ok) throw new RollbackError(result.error);
      return result.value;
    });
    return ok(value);
  } catch (error) {
    if (error instanceof RollbackError) return err(error.appError);
    if (error instanceof AppError) return err(error);
    throw error;
  }
}
