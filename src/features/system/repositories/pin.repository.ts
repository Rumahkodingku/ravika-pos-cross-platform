import { getSetting, setSetting } from '@/db/settings';
import type { Executor } from '@/db/types';
import type { PinState } from '@/features/catalog/types';
import { PIN_ALGO_VERSION, PIN_ITERATIONS } from '../domain/pin';

export function readPinState(db: Executor): PinState {
  return {
    enabled: getSetting<boolean>(db, 'pin_enabled') ?? false,
    hash: getSetting<string>(db, 'pin_hash'),
    salt: getSetting<string>(db, 'pin_salt'),
    iterations: getSetting<number>(db, 'pin_iterations') ?? PIN_ITERATIONS,
    algoVersion: getSetting<number>(db, 'pin_algo_version') ?? PIN_ALGO_VERSION,
    failedAttempts: getSetting<number>(db, 'pin_failed_attempts') ?? 0,
    lockUntil: getSetting<string>(db, 'pin_lock_until'),
  };
}

export function writePinState(db: Executor, state: PinState, now: string): void {
  setSetting(db, 'pin_enabled', state.enabled, now);
  setSetting(db, 'pin_hash', state.hash, now);
  setSetting(db, 'pin_salt', state.salt, now);
  setSetting(db, 'pin_iterations', state.iterations, now);
  setSetting(db, 'pin_algo_version', state.algoVersion, now);
  setSetting(db, 'pin_failed_attempts', state.failedAttempts, now);
  setSetting(db, 'pin_lock_until', state.lockUntil, now);
}

export function clearPinState(db: Executor, now: string): void {
  writePinState(
    db,
    {
      enabled: false,
      hash: null,
      salt: null,
      iterations: PIN_ITERATIONS,
      algoVersion: PIN_ALGO_VERSION,
      failedAttempts: 0,
      lockUntil: null,
    },
    now,
  );
}

export function recordPinFailure(
  db: Executor,
  failedAttempts: number,
  lockUntil: string | null,
  now: string,
): void {
  setSetting(db, 'pin_failed_attempts', failedAttempts, now);
  setSetting(db, 'pin_lock_until', lockUntil, now);
}

export function clearPinFailures(db: Executor, now: string): void {
  setSetting(db, 'pin_failed_attempts', 0, now);
  setSetting(db, 'pin_lock_until', null, now);
}
