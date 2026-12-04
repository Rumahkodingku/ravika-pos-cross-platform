import type { Clock } from '@/core/domain/clock';
import { systemClock } from '@/core/domain/clock';
import { AppError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import type { Executor } from '@/db/types';
import { dateRangeForPreset } from '../domain/date-range';
import {
  findTransactionDetail,
  listTransactions,
} from '../repositories/transaction.repository';
import { findReturnDetail } from '../repositories/return.repository';
import type {
  ReturnDetail,
  TransactionCursor,
  TransactionDetail,
  TransactionFilters,
  TransactionListRow,
} from '../types';

export function listTransactionRows(
  db: Executor,
  filters: TransactionFilters,
  limit: number,
  cursor?: TransactionCursor,
  clock: Clock = systemClock,
): TransactionListRow[] {
  const range = dateRangeForPreset(filters.datePreset, clock);
  return listTransactions(
    db,
    {
      search: filters.search.trim(),
      from: range.from,
      to: range.to,
      paymentMethod: filters.paymentMethod,
      status: filters.status,
    },
    limit,
    cursor,
  );
}

export function getTransactionDetail(
  db: Executor,
  transactionId: string,
): Result<TransactionDetail> {
  const transaction = findTransactionDetail(db, transactionId);
  if (!transaction) {
    return err(new AppError('TRANSACTION_NOT_FOUND', 'Transaksi tidak ditemukan.'));
  }
  return ok(transaction);
}

export function getReturnDetail(db: Executor, returnId: string): Result<ReturnDetail> {
  const ret = findReturnDetail(db, returnId);
  if (!ret) {
    return err(new AppError('RETURN_NOT_FOUND', 'Retur tidak ditemukan.'));
  }
  return ok(ret);
}
