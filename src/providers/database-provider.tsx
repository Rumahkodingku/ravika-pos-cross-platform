import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Directory, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

import { DatabaseManager } from '@/db/database-manager';
import type { DatabaseStats } from '@/db/database-manager';
import type { AppDatabase } from '@/db/types';
import { AppError } from '@/core/domain/errors';
import { queryClient } from '@/core/query/query-client';
import { logger } from '@/core/utils/logger';
import { useCartStore } from '@/stores/cart-store';
import { useSessionStore } from '@/stores/session-store';

type DatabaseStatus = 'loading' | 'ready' | 'fatal';

type DatabaseState = {
  status: DatabaseStatus;
  error: AppError | null;
  db: AppDatabase | null;
  client: SQLite.SQLiteDatabase | null;
  stats: DatabaseStats;
  dbEpoch: number;
  retry: () => void;
  resetDatabase: () => Promise<void>;
};

const initialStats: DatabaseStats = { schemaVersion: 0, expenseCategories: 0 };

const DatabaseContext = createContext<DatabaseState | null>(null);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [manager] = useState(() => new DatabaseManager());
  const [status, setStatus] = useState<DatabaseStatus>('loading');
  const [error, setError] = useState<AppError | null>(null);
  const [db, setDb] = useState<AppDatabase | null>(null);
  const [client, setClient] = useState<SQLite.SQLiteDatabase | null>(null);
  const [stats, setStats] = useState<DatabaseStats>(initialStats);
  const [dbEpoch, setDbEpoch] = useState(0);

  const initialize = useCallback(async () => {
    setStatus('loading');
    setError(null);

    try {
      manager.close();
      const opened = await manager.initialize();

      setDb(opened.db);
      setClient(opened.client);
      setStats(opened.stats);
      setDbEpoch((value) => value + 1);
      setStatus('ready');
    } catch (caught) {
      const appError =
        caught instanceof AppError
          ? caught
          : new AppError('DB_INIT_FAILED', 'Database gagal dibuka.', { cause: caught });
      logger.error(appError.code, appError.message);
      setError(appError);
      setStatus('fatal');
    }
  }, [manager]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void initialize();
    }, 0);

    return () => {
      clearTimeout(timer);
      manager.close();
    };
  }, [initialize, manager]);

  const resetDatabase = useCallback(async () => {
    setStatus('loading');
    setError(null);
    queryClient.clear();
    useCartStore.getState().clear();
    manager.close();
    setDb(null);
    setClient(null);

    try {
      const snapshots = new Directory(Paths.document, 'backups', 'auto');
      if (snapshots.exists) snapshots.delete();
    } catch (caught) {
      logger.error('Gagal menghapus snapshot otomatis', caught);
      const appError = new AppError('DB_INIT_FAILED', 'Snapshot gagal dihapus. Data lama dipertahankan.', {
        cause: caught,
      });
      setError(appError);
      setStatus('fatal');
      throw appError;
    }

    try {
      await SQLite.deleteDatabaseAsync('ravika.db');
    } catch (caught) {
      logger.error('Gagal menghapus database', caught);
      const appError = new AppError('DB_INIT_FAILED', 'Data gagal dihapus.', { cause: caught });
      setError(appError);
      setStatus('fatal');
      throw appError;
    }

    useSessionStore.getState().reset();
    setStats(initialStats);
    await initialize();
  }, [initialize, manager]);

  return (
    <DatabaseContext.Provider
      value={{
        status,
        error,
        db,
        client,
        stats,
        dbEpoch,
        retry: () => void initialize(),
        resetDatabase,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (!context) throw new Error('useDatabase must be used inside DatabaseProvider');
  return context;
}
