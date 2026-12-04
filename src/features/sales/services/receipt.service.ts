import { AppError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import type { Executor } from '@/db/types';
import {
  findReturnReceipt,
  findSaleReceipt,
} from '../repositories/receipt.repository';
import type { ReturnReceiptData, SaleReceiptData } from '../types';

export function getSaleReceipt(
  db: Executor,
  transactionId: string,
): Result<SaleReceiptData> {
  const receipt = findSaleReceipt(db, transactionId);
  if (!receipt) {
    return err(new AppError('TRANSACTION_NOT_FOUND', 'Transaksi tidak ditemukan.'));
  }
  return ok(receipt);
}

export function getReturnReceipt(db: Executor, returnId: string): Result<ReturnReceiptData> {
  const receipt = findReturnReceipt(db, returnId);
  if (!receipt) {
    return err(new AppError('RETURN_NOT_FOUND', 'Retur tidak ditemukan.'));
  }
  return ok(receipt);
}
