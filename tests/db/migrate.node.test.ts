import { describe, expect, it } from '@jest/globals';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as schema from '@/db/schema';
import { createTestDb } from '../helpers/test-db';

const p0Tables = [
  'app_settings',
  'business_profile',
  'categories',
  'daily_closes',
  'expense_categories',
  'expenses',
  'products',
  'return_items',
  'returns',
  'stock_movements',
  'transaction_items',
  'transactions',
];

function tableNames(sqlite: ReturnType<typeof createTestDb>['sqlite']) {
  return (
    sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all() as Array<{ name: string }>
  ).map((table) => table.name);
}

function insertProduct(sqlite: ReturnType<typeof createTestDb>['sqlite'], id: string, sku: string | null) {
  sqlite
    .prepare(
      `INSERT INTO products (id, name, sku, sell_price, cost_price, unit, track_stock, stock_milli, min_stock_milli, is_favorite, is_active, created_at, updated_at)
       VALUES (?, 'Gula', ?, 15000, 10000, 'pcs', 1, 0, 0, 0, 1, '2026-12-03T00:00:00.000Z', '2026-12-03T00:00:00.000Z')`,
    )
    .run(id, sku);
}

describe('M1 migration', () => {
  it('creates every P0 table from an empty database', () => {
    const { sqlite } = createTestDb();
    expect(tableNames(sqlite)).toEqual(expect.arrayContaining([...p0Tables, '__drizzle_migrations']));
  });

  it('is idempotent when migrations run twice', () => {
    const { sqlite, db } = createTestDb();

    migrate(db, { migrationsFolder: './drizzle' });

    const count = sqlite
      .prepare('SELECT COUNT(*) AS count FROM __drizzle_migrations')
      .get() as { count: number };
    expect(count.count).toBe(5);
  });

  it('upgrades an M0 database without losing existing data', () => {
    const sqlite = new Database(':memory:');
    sqlite.pragma('foreign_keys = ON');

    for (const file of ['0000_redundant_ozymandias.sql', '0001_m0_expense_categories_index.sql']) {
      const sql = readFileSync(join('drizzle', file), 'utf8').replaceAll('--> statement-breakpoint', '');
      sqlite.exec(sql);
    }

    sqlite.exec(`CREATE TABLE __drizzle_migrations (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at numeric
    )`);
    sqlite
      .prepare('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)')
      .run('m0-0', 1796264936146);
    sqlite
      .prepare('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)')
      .run('m0-1', 1796264948365);
    sqlite
      .prepare("INSERT INTO expense_categories (id, name, is_default) VALUES ('seed-1', 'Operasional', 1)")
      .run();

    const db = drizzle(sqlite, { schema });
    migrate(db, { migrationsFolder: './drizzle' });

    expect(tableNames(sqlite)).toEqual(expect.arrayContaining(p0Tables));
    const seeded = sqlite
      .prepare('SELECT name FROM expense_categories ORDER BY name')
      .all() as Array<{ name: string }>;
    expect(seeded).toEqual([{ name: 'Operasional' }]);
  });

  it('enforces unique SKU case-insensitively', () => {
    const { sqlite } = createTestDb();
    insertProduct(sqlite, 'p1', 'ABC');

    expect(() => insertProduct(sqlite, 'p2', 'abc')).toThrow(/UNIQUE constraint failed/);
  });

  it('allows products without SKU', () => {
    const { sqlite } = createTestDb();
    insertProduct(sqlite, 'p1', null);
    insertProduct(sqlite, 'p2', null);
    expect(sqlite.prepare('SELECT COUNT(*) AS count FROM products').get()).toEqual({ count: 2 });
  });

  it('enforces unique category name case-insensitively', () => {
    const { sqlite } = createTestDb();
    sqlite
      .prepare(
        "INSERT INTO categories (id, name, created_at, updated_at) VALUES ('c1', 'Minuman', 'x', 'x')",
      )
      .run();

    expect(() =>
      sqlite
        .prepare(
          "INSERT INTO categories (id, name, created_at, updated_at) VALUES ('c2', 'minuman', 'x', 'x')",
        )
        .run(),
    ).toThrow(/UNIQUE constraint failed/);
  });

  it('rejects negative product prices', () => {
    const { sqlite } = createTestDb();
    expect(() => insertProduct(sqlite, 'p1', 'A')).not.toThrow();
    expect(() =>
      sqlite
        .prepare("UPDATE products SET sell_price = -1 WHERE id = 'p1'")
        .run(),
    ).toThrow(/CHECK constraint failed/);
  });

  it('rejects an inconsistent stock movement balance', () => {
    const { sqlite } = createTestDb();
    insertProduct(sqlite, 'p1', 'A');

    expect(() =>
      sqlite
        .prepare(
          `INSERT INTO stock_movements (id, product_id, type, qty_change_milli, stock_before_milli, stock_after_milli, business_date, created_at)
           VALUES ('m1', 'p1', 'initial', 1000, 0, 999, '2026-12-03', 'x')`,
        )
        .run(),
    ).toThrow(/CHECK constraint failed/);
  });

  it('rejects an inconsistent transaction total', () => {
    const { sqlite } = createTestDb();
    expect(() =>
      sqlite
        .prepare(
          `INSERT INTO transactions (id, number, business_date, created_at, subtotal, discount_amount, total, payment_method)
           VALUES ('t1', 'TRX-1', '2026-12-03', 'x', 10000, 1000, 8000, 'cash')`,
        )
        .run(),
    ).toThrow(/CHECK constraint failed/);
  });

  it('rejects an inconsistent daily close difference', () => {
    const { sqlite } = createTestDb();
    expect(() =>
      sqlite
        .prepare(
          `INSERT INTO daily_closes (id, business_date, opening_cash, cash_sales, non_cash_sales, cash_refunds, non_cash_refunds, cash_expenses, non_cash_expenses, expected_cash, actual_cash, difference, closed_at, updated_at)
           VALUES ('d1', '2026-12-03', 0, 0, 0, 0, 0, 0, 0, 100, 90, 0, 'x', 'x')`,
        )
        .run(),
    ).toThrow(/CHECK constraint failed/);
  });

  it('restricts deleting a product that has stock movements', () => {
    const { sqlite } = createTestDb();
    insertProduct(sqlite, 'p1', 'A');
    sqlite
      .prepare(
        `INSERT INTO stock_movements (id, product_id, type, qty_change_milli, stock_before_milli, stock_after_milli, business_date, created_at)
         VALUES ('m1', 'p1', 'initial', 1000, 0, 1000, '2026-12-03', 'x')`,
      )
      .run();

    expect(() => sqlite.prepare("DELETE FROM products WHERE id = 'p1'").run()).toThrow(
      /FOREIGN KEY constraint failed/,
    );
  });
});
