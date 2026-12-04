import { useSessionStore } from '@/stores/session-store';
import { useDatabase } from '@/providers/database-provider';

export type AppGuardState = 'loading' | 'fatal' | 'onboarding' | 'locked' | 'ready';

export function useAppGuard(): AppGuardState {
  const { status } = useDatabase();
  const hasInitialized = useSessionStore((state) => state.hasInitialized);
  const onboardingCompleted = useSessionStore((state) => state.onboardingCompleted);
  const pinEnabled = useSessionStore((state) => state.pinEnabled);
  const isLocked = useSessionStore((state) => state.isLocked);

  if (status !== 'ready') return status;
  if (!hasInitialized) return 'loading';
  if (!onboardingCompleted) return 'onboarding';
  if (pinEnabled && isLocked) return 'locked';
  return 'ready';
}
