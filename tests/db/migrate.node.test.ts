import { describe, expect, it } from '@jest/globals';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

import { createTestDb } from '../helpers/test-db';

describe('migration foundation', () => {
  it('creates the three M0 tables from an empty database', () => {
    const { sqlite } = createTestDb();

    const tables = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all() as Array<{ name: string }>;
    const names = tables.map((table) => table.name);

    expect(names).toEqual(
      expect.arrayContaining(['app_settings', 'business_profile', 'expense_categories']),
    );
    expect(names).toContain('__drizzle_migrations');
  });

  it('is idempotent when migrations run twice', () => {
    const { sqlite, db } = createTestDb();

    migrate(db, { migrationsFolder: './drizzle' });

    const count = sqlite
      .prepare('SELECT COUNT(*) AS count FROM __drizzle_migrations')
      .get() as { count: number };
    expect(count.count).toBe(2);
  });

  it('enforces the business profile singleton check', () => {
    const { sqlite } = createTestDb();

    expect(() =>
      sqlite
        .prepare(
          "INSERT INTO business_profile (id, name, business_type, created_at, updated_at) VALUES (2, 'Toko', 'retail', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')",
        )
        .run(),
    ).toThrow(/CHECK constraint failed/);
  });
});
