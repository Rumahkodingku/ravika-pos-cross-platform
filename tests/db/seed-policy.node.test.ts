import { describe, expect, it } from '@jest/globals';

import { shouldSeedDefaultExpenseCategories } from '@/db/seed-policy';

describe('default expense category seed policy', () => {
  it('seeds on a fresh install', () => {
    expect(shouldSeedDefaultExpenseCategories(0)).toBe(true);
  });

  it('does not reseed an existing install', () => {
    expect(shouldSeedDefaultExpenseCategories(2)).toBe(false);
  });
});
