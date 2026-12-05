import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import {
  createExpense,
  deleteExpense,
  getExpenseRow,
  listExpenseRows,
  updateExpense,
} from '../services/expense.service';
import type { ExpenseInput } from '../services/expense.service';
import type { ExpenseCursor, ExpenseListFilters } from '../types';

const PAGE_SIZE = 50;

export function useExpenseList(filters: ExpenseListFilters) {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.expenses.list(filters),
    queryFn: ({ pageParam }) =>
      unwrapResult(() => listExpenseRows(db!, filters, PAGE_SIZE, pageParam)),
    initialPageParam: undefined as ExpenseCursor | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length === PAGE_SIZE
        ? {
            businessDate: lastPage[lastPage.length - 1]!.businessDate,
            createdAt: lastPage[lastPage.length - 1]!.createdAt,
            id: lastPage[lastPage.length - 1]!.id,
          }
        : undefined,
    enabled: Boolean(db),
  });
}

export function useExpense(id: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.expenses.detail(id),
    queryFn: () => unwrapResult(() => getExpenseRow(db!, id)),
    enabled: Boolean(db && id),
  });
}

function useFinanceInvalidation() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.categories });
    void queryClient.invalidateQueries({ queryKey: ['daily-close'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
  };
}

export function useCreateExpense() {
  const { db } = useDatabase();
  const invalidate = useFinanceInvalidation();

  return useMutation({
    mutationFn: (input: ExpenseInput) =>
      unwrapResult(() => createExpense(createAppDeps(db!), input)),
    onSuccess: invalidate,
  });
}

export function useUpdateExpense() {
  const { db } = useDatabase();
  const invalidate = useFinanceInvalidation();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExpenseInput }) =>
      unwrapResult(() => updateExpense(createAppDeps(db!), id, input)),
    onSuccess: invalidate,
  });
}

export function useDeleteExpense() {
  const { db } = useDatabase();
  const invalidate = useFinanceInvalidation();

  return useMutation({
    mutationFn: (id: string) => unwrapResult(() => deleteExpense(createAppDeps(db!), id)),
    onSuccess: invalidate,
  });
}
