import { ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { runInTransaction } from '@/db/transaction';
import type { AppDatabase, AppDeps } from '@/db/types';
import { dismissChecklistSetting, getBootstrapState } from '../repositories/settings.repository';

export { getBootstrapState };

export function dismissChecklist(deps: AppDeps): Result<void> {
  const now = deps.clock.now().toISOString();
  return runInTransaction(deps.db, (tx) => {
    dismissChecklistSetting(tx, now);
    return ok(undefined);
  });
}

export function readBootstrap(db: AppDatabase) {
  return getBootstrapState(db);
}
