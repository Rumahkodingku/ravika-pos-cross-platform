import type { ProductFilters } from '@/features/catalog/types';
import type { DateRange } from '@/core/domain/date-range';
import type {
  ExpenseListFilters,
} from '@/features/finance/types';
import type { ReportTransactionFilters } from '@/features/reports/types';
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
  dashboard: (date: string) => ['dashboard', date] as const,
  expenses: {
    all: ['expenses'] as const,
    list: (filters: ExpenseListFilters) => ['expenses', 'list', filters] as const,
    detail: (id: string) => ['expenses', 'detail', id] as const,
    categories: ['expenses', 'categories'] as const,
  },
  dailyClose: {
    detail: (date: string) => ['daily-close', 'detail', date] as const,
    history: ['daily-close', 'history'] as const,
    recap: (date: string) => ['daily-close', 'recap', date] as const,
  },
  reports: {
    all: ['reports'] as const,
    summary: (range: DateRange) => ['reports', 'summary', range] as const,
    transactions: (filters: ReportTransactionFilters) =>
      ['reports', 'transactions', filters] as const,
    products: (range: DateRange) => ['reports', 'products', range] as const,
    stock: (date: string) => ['reports', 'stock', date] as const,
    expenses: (range: DateRange) => ['reports', 'expenses', range] as const,
  },
} as const;
