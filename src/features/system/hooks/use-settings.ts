import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import { useSessionStore } from '@/stores/session-store';
import { completeOnboarding, saveOnboardingStep } from '../services/onboarding.service';
import type { OnboardingDraft, OnboardingInput } from '../services/onboarding.service';
import { updateProfile } from '../services/profile.service';
import type { ProfileInput } from '../services/profile.service';
import { dismissChecklist, readBootstrap } from '../services/settings.service';
import { getBusinessProfile } from '../repositories/profile.repository';

export function useBootstrap() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.settings.app,
    queryFn: () => unwrapResult(() => readBootstrap(db!)),
    enabled: Boolean(db),
  });
}

export function useBusinessProfile() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.settings.profile,
    queryFn: () => unwrapResult(() => getBusinessProfile(db!)),
    enabled: Boolean(db),
  });
}

function useSettingsInvalidation() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.settings.app });
    void queryClient.invalidateQueries({ queryKey: queryKeys.settings.profile });
    void queryClient.invalidateQueries({ queryKey: queryKeys.receipts.profile });
  };
}

export function useCompleteOnboarding() {
  const { db } = useDatabase();
  const invalidate = useSettingsInvalidation();

  return useMutation({
    mutationFn: (input: OnboardingInput) =>
      unwrapResult(() => completeOnboarding(createAppDeps(db!), input)),
    onSuccess: (_data, input) => {
      useSessionStore.getState().completeOnboarding(Boolean(input.pin));
      invalidate();
    },
  });
}

export function useSaveOnboardingStep() {
  const { db } = useDatabase();
  const invalidate = useSettingsInvalidation();

  return useMutation({
    mutationFn: ({ step, draft }: { step: 1 | 2 | 3; draft?: OnboardingDraft }) =>
      unwrapResult(() => saveOnboardingStep(createAppDeps(db!), step, draft)),
    onSuccess: invalidate,
  });
}

export function useUpdateProfile() {
  const { db } = useDatabase();
  const invalidate = useSettingsInvalidation();

  return useMutation({
    mutationFn: (input: ProfileInput) =>
      unwrapResult(() => updateProfile(createAppDeps(db!), input)),
    onSuccess: invalidate,
  });
}

export function useDismissChecklist() {
  const { db } = useDatabase();
  const invalidate = useSettingsInvalidation();

  return useMutation({
    mutationFn: () => unwrapResult(() => dismissChecklist(createAppDeps(db!))),
    onSuccess: invalidate,
  });
}

export function useResetData() {
  const { resetDatabase } = useDatabase();
  return useMutation({
    mutationFn: () => resetDatabase(),
  });
}
