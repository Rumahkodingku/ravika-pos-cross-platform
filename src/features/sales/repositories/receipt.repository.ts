import { eq } from 'drizzle-orm';

import { businessProfile } from '@/db/schema';
import type { Executor } from '@/db/types';
import type { ReceiptProfile, ReturnReceiptData, SaleReceiptData } from '../types';
import { findReturnDetail } from './return.repository';
import { findTransactionDetail } from './transaction.repository';

export function getReceiptProfile(db: Executor): ReceiptProfile | null {
  return (
    db
      .select({
        name: businessProfile.name,
        address: businessProfile.address,
        phone: businessProfile.phone,
        receiptFooter: businessProfile.receiptFooter,
      })
      .from(businessProfile)
      .where(eq(businessProfile.id, 1))
      .get() ?? null
  );
}

export function findSaleReceipt(db: Executor, transactionId: string): SaleReceiptData | null {
  const transaction = findTransactionDetail(db, transactionId);
  if (!transaction) return null;
  const profile = getReceiptProfile(db) ?? fallbackReceiptProfile;
  return { transaction, profile };
}

export function findReturnReceipt(db: Executor, returnId: string): ReturnReceiptData | null {
  const returnDetail = findReturnDetail(db, returnId);
  if (!returnDetail) return null;
  const profile = getReceiptProfile(db) ?? fallbackReceiptProfile;
  return { return: returnDetail, profile };
}

export const fallbackReceiptProfile: ReceiptProfile = {
  name: 'RAVIKA POS',
  address: null,
  phone: null,
  receiptFooter: 'Terima kasih',
};
