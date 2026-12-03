import type { BootstrapState } from '@/features/catalog/types';
import { getSetting, setSetting, touchDataChanged } from '@/db/settings';
import type { AppTransaction, Executor } from '@/db/types';
import { getBusinessProfile } from './profile.repository';

export function getBootstrapState(db: Executor): BootstrapState {
  const profile = getBusinessProfile(db);
  const step = getSetting<number>(db, 'onboarding_step') ?? 1;

  return {
    onboardingCompleted: getSetting<boolean>(db, 'onboarding_completed') ?? false,
    onboardingStep: step === 2 || step === 3 ? step : 1,
    pinEnabled: getSetting<boolean>(db, 'pin_enabled') ?? false,
    checklistDismissed: getSetting<boolean>(db, 'checklist_dismissed') ?? false,
    profileName: profile?.name ?? null,
    profileBusinessType: profile?.businessType ?? null,
  };
}

export function dismissChecklistSetting(tx: AppTransaction, now: string): void {
  setSetting(tx, 'checklist_dismissed', true, now);
  touchDataChanged(tx, now);
}
