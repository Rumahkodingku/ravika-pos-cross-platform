import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';

import { useDatabase } from './database-provider';
import { readBootstrap } from '@/features/system/services/settings.service';
import { useSessionStore } from '@/stores/session-store';

const LOCK_AFTER_MS = 5 * 60 * 1000;

export function SessionProvider({ children }: { children: ReactNode }) {
  const { status, db, dbEpoch } = useDatabase();
  const hydrate = useSessionStore((state) => state.hydrate);

  useEffect(() => {
    if (status !== 'ready' || !db) return;

    const bootstrap = readBootstrap(db);
    hydrate({
      pinEnabled: bootstrap.pinEnabled,
      onboardingCompleted: bootstrap.onboardingCompleted,
    });
  }, [db, dbEpoch, hydrate, status]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      const session = useSessionStore.getState();

      if (next === 'background' || next === 'inactive') {
        if (session.pinEnabled && session.onboardingCompleted) {
          session.markBackgrounded(Date.now());
        }
        return;
      }

      if (next === 'active' && session.backgroundedAt) {
        const elapsed = Date.now() - session.backgroundedAt;
        session.markBackgrounded(0);
        if (elapsed >= LOCK_AFTER_MS) session.lock();
      }
    });

    return () => subscription.remove();
  }, []);

  return children;
}
