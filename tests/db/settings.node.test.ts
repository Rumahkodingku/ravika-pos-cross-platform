import { describe, expect, it, jest } from '@jest/globals';

import { getSetting, setSetting, touchDataChanged } from '@/db/settings';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';

function asAppDb(db: unknown) {
  return db as AppDatabase;
}

describe('settings wrapper', () => {
  it('stores and reads typed json values', () => {
    const { db } = createTestDb();
    const appDb = asAppDb(db);

    setSetting(appDb, 'onboarding_completed', true, '2026-12-03T00:00:00.000Z');
    setSetting(appDb, 'onboarding_step', 2, '2026-12-03T00:00:00.000Z');

    expect(getSetting<boolean>(appDb, 'onboarding_completed')).toBe(true);
    expect(getSetting<number>(appDb, 'onboarding_step')).toBe(2);
    expect(getSetting(appDb, 'pin_hash')).toBeNull();
  });

  it('touches last_write_at', () => {
    const { db } = createTestDb();
    const appDb = asAppDb(db);

    touchDataChanged(appDb, '2026-12-03T01:00:00.000Z');

    expect(getSetting<string>(appDb, 'last_write_at')).toBe('2026-12-03T01:00:00.000Z');
  });

  it('returns null for corrupt json instead of crashing', () => {
    const { sqlite, db } = createTestDb();
    sqlite
      .prepare("INSERT INTO app_settings (key, value, updated_at) VALUES ('pin_hash', '{bad', 'x')")
      .run();

    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(getSetting(asAppDb(db), 'pin_hash')).toBeNull();
    warn.mockRestore();
  });
});
