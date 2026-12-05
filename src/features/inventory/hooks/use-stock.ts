import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import { findStockProduct } from '@/db/product-lookup';
import {
  getCriticalStock,
  getStockMovements,
  getStockSummary,
} from '../services/stock-query.service';
import { adjustStock } from '../services/stock.service';
import type { AdjustStockInput } from '../services/stock.service';

const PAGE_SIZE = 50;

export function useStockProduct(id: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.stock.product(id),
    queryFn: () => unwrapResult(() => findStockProduct(db!, id)),
    enabled: Boolean(db && id),
  });
}

export function useStockSummary() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.stock.summary,
    queryFn: () => unwrapResult(() => getStockSummary(db!)),
    enabled: Boolean(db),
  });
}

export function useCriticalStock(limit = 5) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.stock.critical(limit),
    queryFn: () => unwrapResult(() => getCriticalStock(db!, limit)),
    enabled: Boolean(db),
  });
}

export function useStockMovements(productId: string) {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.stock.movements(productId),
    queryFn: ({ pageParam }) =>
      unwrapResult(() => getStockMovements(db!, productId, PAGE_SIZE, pageParam)),
    initialPageParam: undefined as string | undefined,
    // shortcut: cursor only by createdAt; upgrade to (createdAt, id) if same-ms movements skip pages.
    getNextPageParam: (lastPage) =>
      lastPage.length === PAGE_SIZE ? lastPage[lastPage.length - 1]?.createdAt : undefined,
    enabled: Boolean(db && productId),
  });
}

export function useAdjustStock() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdjustStockInput) =>
      unwrapResult(() => adjustStock(createAppDeps(db!), input)),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(variables.productId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.product(variables.productId) });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.stock.movements(variables.productId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.summary });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.critical() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
}
