import type { AppDeps } from '@/db/types';
import type { AppDatabase } from '@/db/types';

let sequence = 0;

export function createTestDeps(db: AppDatabase, nowIso = '2026-12-03T02:00:00.000Z'): AppDeps {
  sequence = 0;
  const clock = { now: () => new Date(nowIso) };
  return {
    db,
    clock,
    ids: {
      newId: () => {
        sequence += 1;
        return `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`;
      },
    },
    randomBytes: (length) => new Uint8Array(length).fill(9),
  };
}
