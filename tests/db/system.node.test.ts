import { describe, expect, it } from '@jest/globals';

import {
  completeOnboarding,
  getOnboardingState,
  saveOnboardingStep,
} from '@/features/system/services/onboarding.service';
import { updateProfile } from '@/features/system/services/profile.service';
import {
  changePin,
  clearExpiredPinLock,
  disablePin,
  enablePin,
  getPinLockState,
  verifyPin,
} from '@/features/system/services/pin.service';
import { dismissChecklist, getBootstrapState } from '@/features/system/services/settings.service';
import { getSetting } from '@/db/settings';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';
import { createTestDeps } from '../helpers/test-deps';

function setup() {
  const { sqlite, db } = createTestDb();
  const appDb = db as unknown as AppDatabase;
  const deps = createTestDeps(appDb);
  return { sqlite, appDb, deps };
}

const completeInput = {
  name: 'Toko RAVIKA',
  businessType: 'retail' as const,
  pin: null,
};

describe('onboarding service', () => {
  it('starts incomplete at step 1', () => {
    const { appDb } = setup();
    expect(getOnboardingState(appDb)).toEqual({
      completed: false,
      step: 1,
      profile: null,
      pinEnabled: false,
    });
  });

  it('persists wizard steps and draft profile', () => {
    const { appDb, deps } = setup();
    expect(saveOnboardingStep(deps, 2, { name: 'Toko Draft' }).ok).toBe(true);
    expect(getOnboardingState(appDb).step).toBe(2);
    expect(getBootstrapState(appDb).profileName).toBe('Toko Draft');

    expect(
      saveOnboardingStep(deps, 3, { businessType: 'grosir' }).ok,
    ).toBe(true);
    expect(getBootstrapState(appDb).profileBusinessType).toBe('grosir');
    expect(getOnboardingState(appDb).completed).toBe(false);
  });

  it('completes onboarding without a pin', () => {
    const { appDb, sqlite, deps } = setup();
    expect(completeOnboarding(deps, completeInput).ok).toBe(true);

    const state = getOnboardingState(appDb);
    expect(state.completed).toBe(true);
    expect(state.step).toBe(3);
    expect(state.pinEnabled).toBe(false);
    expect(state.profile).toMatchObject({
      name: 'Toko RAVIKA',
      businessType: 'retail',
      receiptFooter: 'Terima kasih',
    });
    expect(
      sqlite.prepare('SELECT COUNT(*) AS count FROM business_profile').get(),
    ).toEqual({ count: 1 });
  });

  it('completes onboarding with a hashed pin', () => {
    const { appDb, sqlite, deps } = setup();
    expect(completeOnboarding(deps, { ...completeInput, pin: '1234' }).ok).toBe(true);

    const hash = getSetting<string>(appDb, 'pin_hash');
    const salt = getSetting<string>(appDb, 'pin_salt');
    expect(hash).toBeTruthy();
    expect(salt).toBeTruthy();
    expect(hash).not.toContain('1234');
    expect(getOnboardingState(appDb).pinEnabled).toBe(true);
    expect(
      sqlite.prepare("SELECT COUNT(*) AS count FROM business_profile WHERE id = 2").get(),
    ).toEqual({ count: 0 });
  });

  it('updates the existing profile instead of inserting a second row', () => {
    const { sqlite, deps } = setup();
    completeOnboarding(deps, completeInput);
    completeOnboarding(deps, { ...completeInput, name: 'Toko Baru' });

    expect(
      sqlite.prepare('SELECT COUNT(*) AS count FROM business_profile').get(),
    ).toEqual({ count: 1 });
    expect(
      sqlite.prepare('SELECT name FROM business_profile WHERE id = 1').get(),
    ).toEqual({ name: 'Toko Baru' });
  });

  it('validates name and business type', () => {
    const { deps } = setup();
    expect(completeOnboarding(deps, { ...completeInput, name: ' ' }).ok).toBe(false);
    expect(
      completeOnboarding(deps, {
        ...completeInput,
        businessType: 'salon' as never,
      }).ok,
    ).toBe(false);
    expect(
      completeOnboarding(deps, { ...completeInput, name: 'x'.repeat(101) }).ok,
    ).toBe(false);
  });

  it('rejects an invalid pin during onboarding', () => {
    const { deps } = setup();
    expect(completeOnboarding(deps, { ...completeInput, pin: '123' }).ok).toBe(false);
    expect(completeOnboarding(deps, { ...completeInput, pin: '12a4' }).ok).toBe(false);
  });
});

describe('profile and settings service', () => {
  it('updates the profile', () => {
    const { deps } = setup();
    completeOnboarding(deps, completeInput);

    expect(
      updateProfile(deps, {
        name: 'Toko Maju',
        businessType: 'grosir',
        address: 'Jl. Merdeka 1',
        phone: '0812',
        receiptFooter: 'Terima kasih sudah berbelanja',
      }).ok,
    ).toBe(true);

    const bootstrap = getBootstrapState(deps.db);
    expect(bootstrap.profileName).toBe('Toko Maju');
    expect(bootstrap.onboardingCompleted).toBe(true);
    expect(bootstrap.checklistDismissed).toBe(false);
  });

  it('dismisses the checklist persistently', () => {
    const { deps } = setup();
    expect(dismissChecklist(deps).ok).toBe(true);
    expect(getBootstrapState(deps.db).checklistDismissed).toBe(true);
  });
});

describe('pin service', () => {
  it('enables and verifies a pin', () => {
    const { deps } = setup();
    expect(enablePin(deps, '1234').ok).toBe(true);
    expect(verifyPin(deps, '1234').ok).toBe(true);
    expect(getPinLockState(deps.db, new Date('2026-12-03T02:00:00.000Z')).failedAttempts).toBe(0);
  });

  it('locks after five wrong attempts and unlocks after 30 seconds', () => {
    const { deps } = setup();
    enablePin(deps, '1234');

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const result = verifyPin(deps, '0000', new Date('2026-12-03T02:00:00.000Z'));
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.code).toBe('AUTH_PIN_INVALID');
    }

    const fifth = verifyPin(deps, '0000', new Date('2026-12-03T02:00:00.000Z'));
    expect(fifth.ok).toBe(false);
    if (!fifth.ok) {
      expect(fifth.error.code).toBe('AUTH_PIN_LOCKED');
      expect((fifth.error as { retryAfterSeconds?: number }).retryAfterSeconds).toBe(30);
    }

    const locked = getPinLockState(deps.db, new Date('2026-12-03T02:00:10.000Z'));
    expect(locked.locked).toBe(true);
    expect(locked.retryAfterSeconds).toBe(20);

    const stillLocked = verifyPin(deps, '1234', new Date('2026-12-03T02:00:10.000Z'));
    expect(stillLocked.ok).toBe(false);
    if (!stillLocked.ok) expect(stillLocked.error.code).toBe('AUTH_PIN_LOCKED');

    clearExpiredPinLock(deps.db, new Date('2026-12-03T02:00:31.000Z'));
    expect(
      getPinLockState(deps.db, new Date('2026-12-03T02:00:31.000Z')).failedAttempts,
    ).toBe(0);

    const afterCooldown = verifyPin(deps, '1234', new Date('2026-12-03T02:00:31.000Z'));
    expect(afterCooldown.ok).toBe(true);
  });

  it('requires the old pin to change or disable', () => {
    const { deps } = setup();
    enablePin(deps, '1234');

    expect(changePin(deps, '0000', '5678').ok).toBe(false);
    expect(changePin(deps, '1234', '5678').ok).toBe(true);
    expect(verifyPin(deps, '5678').ok).toBe(true);

    expect(disablePin(deps, '1234').ok).toBe(false);
    expect(disablePin(deps, '5678').ok).toBe(true);
    expect(verifyPin(deps, '5678').ok).toBe(true);
    expect(getPinLockState(deps.db, new Date()).locked).toBe(false);
  });

  it('rejects invalid pin formats', () => {
    const { deps } = setup();
    expect(enablePin(deps, '123').ok).toBe(false);
    expect(enablePin(deps, '1234567').ok).toBe(false);
    expect(enablePin(deps, '12 34').ok).toBe(false);
  });
});
