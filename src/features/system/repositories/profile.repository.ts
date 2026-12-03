import { eq } from 'drizzle-orm';

import { businessProfile } from '@/db/schema';
import type { AppTransaction, Executor } from '@/db/types';
import type { BusinessProfile } from '@/features/catalog/types';

export function getBusinessProfile(db: Executor): BusinessProfile | null {
  return db.select().from(businessProfile).where(eq(businessProfile.id, 1)).get() ?? null;
}

export function upsertBusinessProfile(
  tx: AppTransaction,
  input: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt'>,
  now: string,
): void {
  tx.insert(businessProfile)
    .values({ id: 1, ...input, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({
      target: businessProfile.id,
      set: {
        name: input.name,
        businessType: input.businessType,
        address: input.address,
        phone: input.phone,
        receiptFooter: input.receiptFooter,
        updatedAt: now,
      },
    })
    .run();
}
