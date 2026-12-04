import { AuthError } from '@/core/domain/errors';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { base64ToBytes, bytesToBase64 } from '@/core/utils/base64';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps, AppDatabase } from '@/db/types';
import type { PinState } from '../types';
import {
  PIN_ALGO_VERSION,
  PIN_ITERATIONS,
  PIN_SALT_BYTES,
  constantTimeEqual,
  hashPin,
  validatePinFormat,
} from '../domain/pin';
import { clearPinFailures, readPinState, recordPinFailure, writePinState } from '../repositories/pin.repository';

const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
const INVALID_PIN_MESSAGE = 'PIN harus 4–6 digit angka.';

function invalidPin(message = INVALID_PIN_MESSAGE) {
  return err(new AuthError('AUTH_PIN_INVALID', message));
}

export function enablePin(deps: AppDeps, pin: string): Result<void> {
  if (!validatePinFormat(pin)) return invalidPin();

  const now = deps.clock.now().toISOString();
  const salt = deps.randomBytes(PIN_SALT_BYTES);
  const hash = bytesToBase64(hashPin(pin, salt));
  const encodedSalt = bytesToBase64(salt);

  return runInTransaction(deps.db, (tx) => {
    writePinState(
      tx,
      {
        enabled: true,
        hash,
        salt: encodedSalt,
        iterations: PIN_ITERATIONS,
        algoVersion: PIN_ALGO_VERSION,
        failedAttempts: 0,
        lockUntil: null,
      },
      now,
    );
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function verifyPin(deps: AppDeps, pin: string, at?: Date): Result<void> {
  const state = readPinState(deps.db);
  if (!state.enabled || !state.hash || !state.salt) return ok(undefined);
  if (!validatePinFormat(pin)) return invalidPin();

  const now = at ?? deps.clock.now();
  const nowIso = now.toISOString();
  const lockUntilMs = state.lockUntil ? Date.parse(state.lockUntil) : 0;

  if (lockUntilMs > now.getTime()) {
    return err(
      new AuthError(
        'AUTH_PIN_LOCKED',
        'Terlalu banyak percobaan. Coba lagi nanti.',
        Math.ceil((lockUntilMs - now.getTime()) / 1000),
      ),
    );
  }

  const attempts = lockUntilMs > 0 ? 0 : state.failedAttempts;
  const matches = constantTimeEqual(
    hashPin(pin, base64ToBytes(state.salt)),
    base64ToBytes(state.hash),
  );

  if (matches) {
    return runInTransaction(deps.db, (tx) => {
      clearPinFailures(tx, nowIso);
      touchDataChanged(tx, nowIso);
      return ok(undefined);
    });
  }

  const nextAttempts = attempts + 1;
  const locked = nextAttempts >= MAX_ATTEMPTS;
  const lockUntil = locked
    ? new Date(now.getTime() + LOCK_SECONDS * 1000).toISOString()
    : null;

  const recorded = runInTransaction(deps.db, (tx) => {
    recordPinFailure(tx, nextAttempts, lockUntil, nowIso);
    touchDataChanged(tx, nowIso);
    return ok(undefined);
  });
  if (!recorded.ok) return recorded;

  if (locked) {
    return err(
      new AuthError('AUTH_PIN_LOCKED', 'Terlalu banyak percobaan. Coba lagi nanti.', LOCK_SECONDS),
    );
  }
  return err(new AuthError('AUTH_PIN_INVALID', 'PIN salah.'));
}

export function changePin(deps: AppDeps, oldPin: string, newPin: string): Result<void> {
  if (!validatePinFormat(newPin)) return invalidPin();

  const verified = verifyPin(deps, oldPin);
  if (!verified.ok) return verified;

  return enablePin(deps, newPin);
}

export function disablePin(deps: AppDeps, oldPin: string): Result<void> {
  const verified = verifyPin(deps, oldPin);
  if (!verified.ok) return verified;

  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    writePinState(
      tx,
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
    touchDataChanged(tx, now);
    return ok(undefined);
  });
}

export function getPinState(db: AppDatabase): PinState {
  return readPinState(db);
}

export function getPinLockState(
  db: AppDatabase,
  now: Date,
): { locked: boolean; retryAfterSeconds: number; failedAttempts: number } {
  const state = readPinState(db);
  const lockUntilMs = state.lockUntil ? Date.parse(state.lockUntil) : 0;
  if (lockUntilMs > 0 && lockUntilMs <= now.getTime()) {
    return { locked: false, retryAfterSeconds: 0, failedAttempts: 0 };
  }
  if (lockUntilMs > now.getTime()) {
    return {
      locked: true,
      retryAfterSeconds: Math.ceil((lockUntilMs - now.getTime()) / 1000),
      failedAttempts: state.failedAttempts,
    };
  }
  return { locked: false, retryAfterSeconds: 0, failedAttempts: state.failedAttempts };
}

export function clearExpiredPinLock(db: AppDatabase, now: Date): void {
  const state = readPinState(db);
  const lockUntilMs = state.lockUntil ? Date.parse(state.lockUntil) : 0;
  if (lockUntilMs > 0 && lockUntilMs <= now.getTime()) {
    clearPinFailures(db, now.toISOString());
  }
}
