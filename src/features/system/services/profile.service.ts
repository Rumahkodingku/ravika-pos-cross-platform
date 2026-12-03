import { z } from 'zod';

import { ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import type { BusinessProfile } from '@/features/catalog/types';
import { businessTypes } from './onboarding.service';
import { upsertBusinessProfile } from '../repositories/profile.repository';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Nama usaha wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
  businessType: z.enum(businessTypes, { message: 'Jenis usaha tidak valid.' }),
  address: z.string().trim().max(200, 'Alamat maksimal 200 karakter.').nullable(),
  phone: z.string().trim().max(30, 'Telepon maksimal 30 karakter.').nullable(),
  receiptFooter: z
    .string()
    .trim()
    .min(1, 'Footer struk wajib diisi.')
    .max(100, 'Footer maksimal 100 karakter.'),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export function updateProfile(deps: AppDeps, input: ProfileInput): Result<void> {
  const parsed = validateCommand(profileSchema, input);
  if (!parsed.ok) return parsed;

  const now = deps.clock.now().toISOString();
  const profile: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt'> = {
    name: parsed.value.name,
    businessType: parsed.value.businessType,
    address: parsed.value.address,
    phone: parsed.value.phone,
    receiptFooter: parsed.value.receiptFooter,
  };

  return runInTransaction(deps.db, (tx) => {
    upsertBusinessProfile(tx, profile, now);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}
