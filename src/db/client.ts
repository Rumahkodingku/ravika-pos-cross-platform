import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';

import { DatabaseError } from '@/core/domain/errors';
import * as schema from './schema';

export function openAppDatabase() {
  const client = SQLite.openDatabaseSync('ravika.db', {
    enableChangeListener: false,
  });

  client.execSync('PRAGMA journal_mode = WAL');
  client.execSync('PRAGMA foreign_keys = ON');
  client.execSync('PRAGMA busy_timeout = 5000');
  client.execSync('PRAGMA synchronous = FULL');

  const journal = client.getFirstSync<{ journal_mode: string }>('PRAGMA journal_mode');
  if (journal?.journal_mode?.toLowerCase() !== 'wal') {
    client.closeSync();
    throw new DatabaseError('DB_INIT_FAILED', 'Database gagal dibuka.');
  }

  return { client, db: drizzle(client, { schema }) };
}
