import type { ProductFilters } from '@/features/catalog/types';
import type {
  PosProductFilters,
  TransactionFilters,
} from '@/features/sales/types';

export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters) => ['products', 'list', filters] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
    deletability: (id: string) => ['products', 'deletability', id] as const,
  },
  pos: {
    products: (filters: PosProductFilters) => ['pos', 'products', filters] as const,
    categories: ['pos', 'categories'] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  stock: {
    product: (id: string) => ['stock', 'product', id] as const,
    summary: ['stock', 'summary'] as const,
    critical: (limit = 5) => ['stock', 'critical', limit] as const,
    movements: (productId: string) => ['stock', 'movements', productId] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    list: (filters: TransactionFilters) => ['transactions', 'list', filters] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },
  returns: {
    byTransaction: (transactionId: string) => ['returns', 'transaction', transactionId] as const,
    detail: (id: string) => ['returns', 'detail', id] as const,
  },
  receipts: {
    profile: ['receipts', 'profile'] as const,
  },
  settings: {
    profile: ['settings', 'profile'] as const,
    app: ['settings', 'app'] as const,
  },
} as const;
