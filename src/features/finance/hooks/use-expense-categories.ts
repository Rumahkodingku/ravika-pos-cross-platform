import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import {
  createExpenseCategory,
  deleteExpenseCategory,
  listExpenseCategoryRows,
  renameExpenseCategory,
} from '../services/expense-category.service';

export function useExpenseCategories() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.expenses.categories,
    queryFn: () => unwrapResult(() => listExpenseCategoryRows(db!)),
    enabled: Boolean(db),
  });
}

function useCategoryInvalidation() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.categories });
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateExpenseCategory() {
  const { db } = useDatabase();
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: (name: string) =>
      unwrapResult(() => createExpenseCategory(createAppDeps(db!), { name })),
    onSuccess: invalidate,
  });
}

export function useRenameExpenseCategory() {
  const { db } = useDatabase();
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      unwrapResult(() => renameExpenseCategory(createAppDeps(db!), id, { name })),
    onSuccess: invalidate,
  });
}

export function useDeleteExpenseCategory() {
  const { db } = useDatabase();
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: (id: string) =>
      unwrapResult(() => deleteExpenseCategory(createAppDeps(db!), id)),
    onSuccess: invalidate,
  });
}
