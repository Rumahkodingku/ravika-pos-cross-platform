import { Directory, File, Paths } from 'expo-file-system';
import type * as SQLite from 'expo-sqlite';

export async function createPreMigrationSnapshot(client: SQLite.SQLiteDatabase) {
  await client.execAsync('PRAGMA wal_checkpoint(TRUNCATE)');
  const bytes = await client.serializeAsync();

  const dir = new Directory(Paths.document, 'backups', 'auto');
  dir.create({ intermediates: true, idempotent: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = new File(dir, `snapshot-${stamp}.sqlite`);
  file.write(bytes);

  return file.uri;
}
