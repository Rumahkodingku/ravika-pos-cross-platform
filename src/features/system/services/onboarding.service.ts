import { z } from 'zod';

import { ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { bytesToBase64 } from '@/core/utils/base64';
import { setSetting, touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import type { BusinessProfile } from '@/features/catalog/types';
import {
  PIN_ALGO_VERSION,
  PIN_ITERATIONS,
  PIN_SALT_BYTES,
  hashPin,
  validatePinFormat,
} from '../domain/pin';
import { getBootstrapState } from '../repositories/settings.repository';
import { getBusinessProfile, upsertBusinessProfile } from '../repositories/profile.repository';
import { writePinState } from '../repositories/pin.repository';

const businessTypes = ['retail', 'warung_kelontong', 'fnb', 'jasa', 'grosir', 'lainnya'] as const;

const onboardingSchema = z.object({
  name: z.string().trim().min(1, 'Nama usaha wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
  businessType: z.enum(businessTypes, { message: 'Jenis usaha tidak valid.' }),
  pin: z
    .string()
    .nullable()
    .optional()
    .refine((value) => value === null || value === undefined || validatePinFormat(value), {
      message: 'PIN harus 4–6 digit angka.',
    }),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

const draftSchema = z.object({
  name: z.string().trim().min(1, 'Nama usaha wajib diisi.').max(100, 'Nama maksimal 100 karakter.').optional(),
  businessType: z.enum(businessTypes, { message: 'Jenis usaha tidak valid.' }).optional(),
});

const stepSchema = z.object({
  step: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  draft: draftSchema.optional(),
});

export type OnboardingDraft = z.infer<typeof draftSchema>;

export function getOnboardingState(db: AppDeps['db']) {
  const bootstrap = getBootstrapState(db);
  return {
    completed: bootstrap.onboardingCompleted,
    step: bootstrap.onboardingStep,
    profile: getBusinessProfile(db),
    pinEnabled: bootstrap.pinEnabled,
  };
}

export function saveOnboardingStep(
  deps: AppDeps,
  step: 1 | 2 | 3,
  draft?: OnboardingDraft,
): Result<void> {
  const parsed = validateCommand(stepSchema, { step, draft });
  if (!parsed.ok) return parsed;

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    const existing = getBusinessProfile(tx);
    const name = parsed.value.draft?.name ?? existing?.name;

    if (name) {
      upsertBusinessProfile(
        tx,
        {
          name,
          businessType:
            parsed.value.draft?.businessType ?? existing?.businessType ?? 'retail',
          address: existing?.address ?? null,
          phone: existing?.phone ?? null,
          receiptFooter: existing?.receiptFooter ?? 'Terima kasih',
        },
        now,
      );
    }

    setSetting(tx, 'onboarding_step', parsed.value.step, now);
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function completeOnboarding(deps: AppDeps, input: OnboardingInput): Result<void> {
  const parsed = validateCommand(onboardingSchema, input);
  if (!parsed.ok) return parsed;

  const nowDate = deps.clock.now();
  const now = nowDate.toISOString();
  const pin = parsed.value.pin ?? null;

  let pinState:
    | { salt: string; hash: string }
    | null = null;

  if (pin) {
    const salt = deps.randomBytes(PIN_SALT_BYTES);
    pinState = {
      salt: bytesToBase64(salt),
      hash: bytesToBase64(hashPin(pin, salt)),
    };
  }

  const profile: Omit<BusinessProfile, 'id' | 'createdAt' | 'updatedAt'> = {
    name: parsed.value.name,
    businessType: parsed.value.businessType,
    address: null,
    phone: null,
    receiptFooter: 'Terima kasih',
  };

  return runInTransaction(deps.db, (tx) => {
    upsertBusinessProfile(tx, profile, now);
    setSetting(tx, 'onboarding_completed', true, now);
    setSetting(tx, 'onboarding_step', 3, now);

    if (pinState) {
      writePinState(
        tx,
        {
          enabled: true,
          hash: pinState.hash,
          salt: pinState.salt,
          iterations: PIN_ITERATIONS,
          algoVersion: PIN_ALGO_VERSION,
          failedAttempts: 0,
          lockUntil: null,
        },
        now,
      );
    } else {
      setSetting(tx, 'pin_enabled', false, now);
    }

    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export { businessTypes };
