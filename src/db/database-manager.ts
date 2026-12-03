import { count } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import type * as SQLite from 'expo-sqlite';

import { AppError, DatabaseError } from '@/core/domain/errors';
import migrations from '../../drizzle/migrations';
import { openAppDatabase } from './client';
import { shouldCreatePreMigrationSnapshot } from './migration-policy';
import { expenseCategories } from './schema';
import { shouldSeedDefaultExpenseCategories } from './seed-policy';
import { seedDefaultExpenseCategories } from './seed';
import { createPreMigrationSnapshot } from './snapshot';
import type { AppDatabase } from './types';

export type DatabaseStats = {
  schemaVersion: number;
  expenseCategories: number;
};

function appliedMigrationCount(client: SQLite.SQLiteDatabase) {
  const table = client.getFirstSync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'",
  );
  if (!table) return 0;

  const row = client.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM __drizzle_migrations',
  );
  return row?.count ?? 0;
}

function readStats(client: SQLite.SQLiteDatabase, db: AppDatabase): DatabaseStats {
  const row = db.select({ value: count() }).from(expenseCategories).get();

  return {
    schemaVersion: appliedMigrationCount(client),
    expenseCategories: row?.value ?? 0,
  };
}

export class DatabaseManager {
  private client: SQLite.SQLiteDatabase | null = null;
  private db: AppDatabase | null = null;
  private stats: DatabaseStats = { schemaVersion: 0, expenseCategories: 0 };

  async initialize() {
    let opened: ReturnType<typeof openAppDatabase> | undefined;

    try {
      opened = openAppDatabase();
      const { client, db } = opened;
      const applied = appliedMigrationCount(client);

      if (shouldCreatePreMigrationSnapshot(applied, migrations.journal.entries.length)) {
        await createPreMigrationSnapshot(client);
      }

      await migrate(db, migrations);
      if (shouldSeedDefaultExpenseCategories(applied)) {
        seedDefaultExpenseCategories(db);
      }
      this.stats = readStats(client, db);

      this.client = client;
      this.db = db;

      return { client, db, stats: this.stats };
    } catch (error) {
      opened?.client.closeSync();
      if (error instanceof AppError) throw error;
      throw new DatabaseError('DB_INIT_FAILED', 'Database gagal dibuka.', { cause: error });
    }
  }

  close() {
    this.client?.closeSync();
    this.client = null;
    this.db = null;
  }

  getDatabase() {
    if (!this.db) throw new DatabaseError('DB_INIT_FAILED', 'Database belum siap.');
    return this.db;
  }

  getStats() {
    return this.stats;
  }
}
