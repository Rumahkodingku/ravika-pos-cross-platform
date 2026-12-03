import { describe, expect, it } from '@jest/globals';

import { seedDefaultExpenseCategories } from '@/db/seed';
import type { AppDatabase } from '@/db/types';
import { createTestDb } from '../helpers/test-db';

function countCategories(sqlite: ReturnType<typeof createTestDb>['sqlite']) {
  const row = sqlite.prepare('SELECT COUNT(*) AS count FROM expense_categories').get() as {
    count: number;
  };
  return row.count;
}

describe('seed default expense categories', () => {
  it('inserts four default categories', () => {
    const { sqlite, db } = createTestDb();
    seedDefaultExpenseCategories(db as unknown as AppDatabase);

    expect(countCategories(sqlite)).toBe(4);

    const rows = sqlite
      .prepare('SELECT name, is_default FROM expense_categories ORDER BY name')
      .all() as Array<{ name: string; is_default: number }>;
    expect(rows.map((row) => row.name)).toEqual([
      'Lainnya',
      'Operasional',
      'Pembelian stok',
      'Prive',
    ]);
    expect(rows.every((row) => row.is_default === 1)).toBe(true);
  });

  it('does not duplicate categories when seeded twice', () => {
    const { sqlite, db } = createTestDb();

    seedDefaultExpenseCategories(db as unknown as AppDatabase);
    seedDefaultExpenseCategories(db as unknown as AppDatabase);

    expect(countCategories(sqlite)).toBe(4);
  });

  it('rejects a duplicate category name with different case', () => {
    const { sqlite, db } = createTestDb();
    seedDefaultExpenseCategories(db as unknown as AppDatabase);

    expect(() =>
      sqlite
        .prepare("INSERT INTO expense_categories (id, name, is_default) VALUES ('x', 'operasional', 0)")
        .run(),
    ).toThrow(/UNIQUE constraint failed/);
  });
});
