import * as Crypto from 'expo-crypto';

import { systemClock } from '@/core/domain/clock';
import { cryptoIdGenerator } from '@/core/utils/ids';
import type { AppDatabase, AppDeps } from '@/db/types';

export function cryptoRandomBytes(length: number): Uint8Array {
  return Crypto.getRandomBytes(length);
}

export function createAppDeps(db: AppDatabase): AppDeps {
  return {
    db,
    clock: systemClock,
    ids: cryptoIdGenerator,
    randomBytes: cryptoRandomBytes,
  };
}
