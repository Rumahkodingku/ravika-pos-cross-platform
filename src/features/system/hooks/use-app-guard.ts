import { useDatabase } from '@/providers/database-provider';

export type AppGuardState = 'loading' | 'fatal' | 'ready';

export function useAppGuard(): AppGuardState {
  const { status } = useDatabase();

  // shortcut: onboarding/PIN guards ditambahkan di M1-E2 dan M1-E3
  return status;
}
