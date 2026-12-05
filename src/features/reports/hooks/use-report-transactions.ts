import { useInfiniteQuery } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { toReadClient } from '@/db/read-models';
import { getReportTransactions } from '@/db/read-models/reports';
import { useDatabase } from '@/providers/database-provider';
import type { ReportTransactionFilters } from '../types';

const PAGE_SIZE = 50;

export function useReportTransactions(filters: ReportTransactionFilters) {
  const { client } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.reports.transactions(filters),
    queryFn: ({ pageParam }) =>
      getReportTransactions(toReadClient(client), filters, PAGE_SIZE, pageParam),
    initialPageParam: undefined as { createdAt: string; id: string } | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(client),
  });
}
