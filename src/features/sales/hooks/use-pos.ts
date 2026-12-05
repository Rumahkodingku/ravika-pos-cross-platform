import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { systemClock } from '@/core/domain/clock';
import { queryKeys } from '@/core/query/query-keys';
import { unwrapResult } from '@/core/query/unwrap-result';
import { createAppDeps } from '@/core/utils/app-deps';
import { useDatabase } from '@/providers/database-provider';
import { useCartStore } from '@/stores/cart-store';
import { checkout } from '../services/checkout.service';
import type { CheckoutInput } from '../services/checkout.service';
import { createReturn } from '../services/return.service';
import type { ReturnInput } from '../services/return.service';
import {
  listPosCategories,
  listPosProducts,
} from '../repositories/pos-product.repository';
import { listReturnsByTransaction } from '../repositories/return.repository';
import { fallbackReceiptProfile, getReceiptProfile } from '../repositories/receipt.repository';
import {
  getReturnDetail,
  getTransactionDetail,
  listTransactionRows,
} from '../services/transaction-query.service';
import type {
  PosProductFilters,
  TransactionCursor,
  TransactionFilters,
} from '../types';

const PAGE_SIZE = 50;

export function usePosProducts(filters: PosProductFilters) {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.pos.products(filters),
    queryFn: ({ pageParam }) =>
      unwrapResult(() => listPosProducts(db!, filters, PAGE_SIZE, pageParam)),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length * PAGE_SIZE : undefined,
    enabled: Boolean(db),
  });
}

export function usePosCategories() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.pos.categories,
    queryFn: () => unwrapResult(() => listPosCategories(db!, 100)),
    enabled: Boolean(db),
  });
}

export function useTransactionList(filters: TransactionFilters) {
  const { db } = useDatabase();

  return useInfiniteQuery({
    queryKey: queryKeys.transactions.list(filters),
    queryFn: ({ pageParam }) =>
      unwrapResult(() =>
        listTransactionRows(db!, filters, PAGE_SIZE, pageParam, systemClock),
      ),
    initialPageParam: undefined as TransactionCursor | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length === PAGE_SIZE
        ? { createdAt: lastPage[lastPage.length - 1]!.createdAt, id: lastPage[lastPage.length - 1]!.id }
        : undefined,
    enabled: Boolean(db),
  });
}

export function useTransactionDetail(id: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.transactions.detail(id),
    queryFn: () => unwrapResult(() => getTransactionDetail(db!, id)),
    enabled: Boolean(db && id),
  });
}

export function useReturnsByTransaction(transactionId: string) {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.returns.byTransaction(transactionId),
    queryFn: () => unwrapResult(() => listReturnsByTransaction(db!, transactionId)),
    enabled: Boolean(db && transactionId),
  });
}

export function useReceiptProfile() {
  const { db } = useDatabase();

  return useQuery({
    queryKey: queryKeys.receipts.profile,
    queryFn: () => unwrapResult(() => getReceiptProfile(db!)),
    enabled: Boolean(db),
  });
}

export function useSaleReceipt(id: string) {
  const transaction = useTransactionDetail(id);
  const profile = useReceiptProfile();

  return {
    data: transaction.data
      ? { transaction: transaction.data, profile: profile.data ?? fallbackReceiptProfile }
      : undefined,
    isLoading: transaction.isLoading || profile.isLoading,
    isError: transaction.isError || profile.isError,
    refetch: () => {
      void transaction.refetch();
      void profile.refetch();
    },
  };
}

export function useReturnReceipt(id: string) {
  const { db } = useDatabase();
  const detail = useQuery({
    queryKey: queryKeys.returns.detail(id),
    queryFn: () => unwrapResult(() => getReturnDetail(db!, id)),
    enabled: Boolean(db && id),
  });
  const profile = useReceiptProfile();

  return {
    data: detail.data
      ? { return: detail.data, profile: profile.data ?? fallbackReceiptProfile }
      : undefined,
    isLoading: detail.isLoading || profile.isLoading,
    isError: detail.isError || profile.isError,
    refetch: () => {
      void detail.refetch();
      void profile.refetch();
    },
  };
}

export function useCheckout() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CheckoutInput) =>
      unwrapResult(() => checkout(createAppDeps(db!), input)),
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stock.summary });
      void queryClient.invalidateQueries({ queryKey: ['stock', 'critical'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
      void queryClient.invalidateQueries({ queryKey: ['daily-close'] });
      for (const productId of new Set(input.lines.map((line) => line.productId))) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.stock.product(productId) });
        void queryClient.invalidateQueries({ queryKey: queryKeys.stock.movements(productId) });
      }
      useCartStore.getState().clear();
    },
  });
}

export function useCreateReturn() {
  const { db } = useDatabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ReturnInput) =>
      unwrapResult(() => createReturn(createAppDeps(db!), input)),
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.transactions.detail(input.transactionId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.returns.byTransaction(input.transactionId),
      });
      void queryClient.invalidateQueries({ queryKey: ['returns', 'detail'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: ['pos', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['stock'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
      void queryClient.invalidateQueries({ queryKey: ['daily-close'] });
    },
  });
}
