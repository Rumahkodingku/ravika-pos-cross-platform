import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { createAppDeps } from '@/core/utils/app-deps';
import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { useDatabase } from '@/providers/database-provider';
import {
  canDeleteProduct,
  createProduct,
  deleteProduct,
  getProduct,
  listProductRows,
  setProductActive,
  updateProduct,
} from '../services/product.service';
import type { ProductInput } from '../services/product.service';
import type { ProductFilters } from '../types';

const PAGE_SIZE = 50;

export function useProducts(filters: ProductFilters) {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: ({ pageParam }) =>
      unwrapResult(() => listProductRows(db!, filters, PAGE_SIZE, pageParam)),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length * PAGE_SIZE : undefined,
    enabled: Boolean(db),
  });
}

export function useProduct(id: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => unwrapResult(() => getProduct(db!, id)),
    enabled: Boolean(db && id),
  });
}

export function useCanDeleteProduct(id: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.products.deletability(id),
    queryFn: () => unwrapResult(() => canDeleteProduct(db!, id)),
    enabled: Boolean(db && id),
  });
}

function useProductInvalidation() {
  const queryClient = useQueryClient();
  return {
    products: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
    categories: () => queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
    pos: () => {
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pos.categories });
    },
    stock: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.summary });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.critical() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  };
}

export function useCreateProduct() {
  const { db } = useDatabase();
  const invalidation = useProductInvalidation();

  return useMutation({
    mutationFn: (input: ProductInput) =>
      unwrapResult(() => createProduct(createAppDeps(db!), input)),
    onSuccess: () => {
      void invalidation.products();
      void invalidation.categories();
      invalidation.pos();
      invalidation.stock();
    },
  });
}

export function useUpdateProduct() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();
  const invalidation = useProductInvalidation();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProductInput }) =>
      unwrapResult(() => updateProduct(createAppDeps(db!), id, input)),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(variables.id) });
      void invalidation.products();
      void invalidation.categories();
      invalidation.pos();
      invalidation.stock();
    },
  });
}

export function useSetProductActive() {
  const { db } = useDatabase();
  const invalidation = useProductInvalidation();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      unwrapResult(() => setProductActive(createAppDeps(db!), id, isActive)),
    onSuccess: () => {
      void invalidation.products();
      void invalidation.categories();
      invalidation.pos();
      invalidation.stock();
    },
  });
}

export function useDeleteProduct() {
  const { db } = useDatabase();
  const invalidation = useProductInvalidation();

  return useMutation({
    mutationFn: (id: string) => unwrapResult(() => deleteProduct(createAppDeps(db!), id)),
    onSuccess: () => {
      void invalidation.products();
      void invalidation.categories();
      invalidation.pos();
      invalidation.stock();
    },
  });
}
