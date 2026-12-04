export type ProductStatusFilter = 'active' | 'inactive' | 'all';

export type ProductFilters = {
  search: string;
  categoryId: string | null;
  status: ProductStatusFilter;
  lowStockOnly: boolean;
};

export type ProductListRow = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  categoryName: string | null;
  sellPrice: number;
  costPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
