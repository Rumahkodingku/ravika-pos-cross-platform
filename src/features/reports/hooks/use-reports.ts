import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { DateRange } from '@/core/domain/date-range';
import { queryKeys } from '@/core/query/query-keys';
import { toReadClient } from '@/db/read-models';
import { getReportExpenses, getReportProducts, getReportSummary } from '@/db/read-models/reports';
import { getReportStock } from '@/db/read-models/stock';
import { useDatabase } from '@/providers/database-provider';

const PAGE_SIZE = 50;

export function useReportSummary(range: DateRange) {
  const { client } = useDatabase();

  return useQuery({
    queryKey: queryKeys.reports.summary(range),
    queryFn: () => getReportSummary(toReadClient(client), range),
    enabled: Boolean(client),
  });
}

export function useReportProducts(range: DateRange) {
  const { client } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.reports.products(range),
    queryFn: ({ pageParam }) =>
      getReportProducts(toReadClient(client), range, PAGE_SIZE, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.rows.length === PAGE_SIZE ? allPages.length * PAGE_SIZE : undefined,
    enabled: Boolean(client),
  });
}

export function useReportStock(date: string) {
  const { client } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.reports.stock(date),
    queryFn: ({ pageParam }) => getReportStock(toReadClient(client), date, PAGE_SIZE, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.rows.length === PAGE_SIZE ? allPages.length * PAGE_SIZE : undefined,
    enabled: Boolean(client && date),
  });
}

export function useReportExpenses(range: DateRange) {
  const { client } = useDatabase();

  return useQuery({
    queryKey: queryKeys.reports.expenses(range),
    queryFn: () => getReportExpenses(toReadClient(client), range),
    enabled: Boolean(client),
  });
}
