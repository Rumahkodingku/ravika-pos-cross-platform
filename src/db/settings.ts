import { eq } from 'drizzle-orm';

import { logger } from '@/core/utils/logger';
import { appSettings } from './schema';
import type { Executor } from './types';

export type AppSettingKey =
  | 'onboarding_completed'
  | 'onboarding_step'
  | 'checklist_dismissed'
  | 'pin_enabled'
  | 'pin_hash'
  | 'pin_salt'
  | 'pin_iterations'
  | 'pin_algo_version'
  | 'pin_failed_attempts'
  | 'pin_lock_until'
  | 'last_closed_business_date'
  | 'last_write_at';

export function getSetting<T>(db: Executor, key: AppSettingKey): T | null {
  const row = db.select().from(appSettings).where(eq(appSettings.key, key)).get();
  if (!row) return null;

  try {
    return JSON.parse(row.value) as T;
  } catch {
    logger.warn('Corrupt setting', key);
    return null;
  }
}

export function setSetting<T>(db: Executor, key: AppSettingKey, value: T, now: string): void {
  const encoded = JSON.stringify(value);
  db.insert(appSettings)
    .values({ key, value: encoded, updatedAt: now })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value: encoded, updatedAt: now },
    })
    .run();
}

export function deleteSetting(db: Executor, key: AppSettingKey): void {
  db.delete(appSettings).where(eq(appSettings.key, key)).run();
}

export function touchDataChanged(db: Executor, now: string): void {
  setSetting(db, 'last_write_at', now, now);
}
