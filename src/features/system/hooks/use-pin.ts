import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import { useSessionStore } from '@/stores/session-store';
import {
  changePin,
  disablePin,
  enablePin,
  getPinLockState,
  verifyPin,
} from '../services/pin.service';

export function useEnablePin() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pin: string) => unwrapResult(() => enablePin(createAppDeps(db!), pin)),
    onSuccess: () => {
      useSessionStore.setState({ pinEnabled: true });
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.app });
    },
  });
}

export function useDisablePin() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pin: string) => unwrapResult(() => disablePin(createAppDeps(db!), pin)),
    onSuccess: () => {
      useSessionStore.setState({ pinEnabled: false, isLocked: false });
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.app });
    },
  });
}

export function useChangePin() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ oldPin, newPin }: { oldPin: string; newPin: string }) =>
      unwrapResult(() => changePin(createAppDeps(db!), oldPin, newPin)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.app });
    },
  });
}

export function usePinLockState() {
  const { db } = useDatabase();
  return db
    ? getPinLockState(db, new Date())
    : { locked: false, retryAfterSeconds: 0, failedAttempts: 0 };
}

export function useVerifyPin() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pin: string) => unwrapResult(() => verifyPin(createAppDeps(db!), pin)),
    onSuccess: () => useSessionStore.getState().unlock(),
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.app });
    },
  });
}
