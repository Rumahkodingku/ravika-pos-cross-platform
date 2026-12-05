import type Database from 'better-sqlite3';
import type { AsyncReadClient } from '@/db/read-models/types';

export function createTestReadClient(sqlite: Database.Database): AsyncReadClient {
  return {
    async getAllAsync<T>(source: string, ...params: (string | number | null)[]) {
      return sqlite.prepare(source).all(...params) as T[];
    },
    async getFirstAsync<T>(source: string, ...params: (string | number | null)[]) {
      return (sqlite.prepare(source).get(...params) ?? null) as T | null;
    },
  };
}
