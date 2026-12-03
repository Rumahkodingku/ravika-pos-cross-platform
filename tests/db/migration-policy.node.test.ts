import { describe, expect, it } from '@jest/globals';

import { shouldCreatePreMigrationSnapshot } from '@/db/migration-policy';

describe('pre-migration snapshot policy', () => {
  it('skips snapshot on a fresh database', () => {
    expect(shouldCreatePreMigrationSnapshot(0, 2)).toBe(false);
  });

  it('skips snapshot when all migrations are applied', () => {
    expect(shouldCreatePreMigrationSnapshot(2, 2)).toBe(false);
  });

  it('creates snapshot when a migration is pending', () => {
    expect(shouldCreatePreMigrationSnapshot(1, 2)).toBe(true);
  });
});
