import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Clock } from '@/core/domain/clock';
import { systemClock } from '@/core/domain/clock';
import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import { listDailyCloses } from '../repositories/daily-close.repository';
import {
  getCloseFormData,
  getDailyCloseRecap,
  hasCloseForDate,
  listClosedDates,
  saveDailyClose,
} from '../services/daily-close.service';
import type { DailyCloseInput } from '../services/daily-close.service';

const PAGE_SIZE = 50;

export function useDailyClose(date: string, clock: Clock = systemClock) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.dailyClose.detail(date),
    queryFn: () => unwrapResult(() => getCloseFormData(db!, date, clock)),
    enabled: Boolean(db && date),
  });
}

export function useCloseExists(date: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: [...queryKeys.dailyClose.detail(date), 'exists'] as const,
    queryFn: () => hasCloseForDate(db!, date),
    enabled: Boolean(db && date),
  });
}

export function useCloseDates() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: [...queryKeys.dailyClose.history, 'dates'] as const,
    queryFn: () => listClosedDates(db!),
    enabled: Boolean(db),
  });
}

export function useDailyCloseHistory() {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.dailyClose.history,
    queryFn: ({ pageParam }) => listDailyCloses(db!, PAGE_SIZE, pageParam),
    initialPageParam: undefined as { businessDate: string; id: string } | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length === PAGE_SIZE
        ? {
            businessDate: lastPage[lastPage.length - 1]!.businessDate,
            id: lastPage[lastPage.length - 1]!.id,
          }
        : undefined,
    enabled: Boolean(db),
  });
}

export function useDailyCloseRecap(date: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.dailyClose.recap(date),
    queryFn: () => unwrapResult(() => getDailyCloseRecap(db!, date)),
    enabled: Boolean(db && date),
  });
}

export function useSaveDailyClose() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DailyCloseInput) =>
      unwrapResult(() => saveDailyClose(createAppDeps(db!), input)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['daily-close'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}
