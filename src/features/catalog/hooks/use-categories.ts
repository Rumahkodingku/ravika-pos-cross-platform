import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../services/category.service';

export function useCategories(limit = 100) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: () => unwrapResult(() => listCategories(db!, limit)),
    enabled: Boolean(db),
  });
}

export function useCreateCategory() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) =>
      unwrapResult(() => createCategory(createAppDeps(db!), { name })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pos.categories });
    },
  });
}

export function useUpdateCategory() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      unwrapResult(() => updateCategory(createAppDeps(db!), id, { name })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pos.categories });
    },
  });
}

export function useDeleteCategory() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      unwrapResult(() => deleteCategory(createAppDeps(db!), id)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pos.categories });
    },
  });
}
