import type { ProductFilters } from '@/features/catalog/types';

export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters) => ['products', 'list', filters] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
    deletability: (id: string) => ['products', 'deletability', id] as const,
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
  settings: {
    profile: ['settings', 'profile'] as const,
    app: ['settings', 'app'] as const,
  },
} as const;
