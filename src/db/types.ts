import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type { Clock } from '@/core/domain/clock';
import type { IdGenerator } from '@/core/utils/ids';
import type * as schema from './schema';

export type AppDatabase = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
export type AppTransaction = Parameters<Parameters<AppDatabase['transaction']>[0]>[0];

export type Executor = AppDatabase | AppTransaction;

export type AppDeps = {
  db: AppDatabase;
  clock: Clock;
  ids: IdGenerator;
  randomBytes: (length: number) => Uint8Array;
};
