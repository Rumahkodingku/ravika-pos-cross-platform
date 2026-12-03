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

export type StockSummary = {
  value: number;
  trackedCount: number;
  criticalCount: number;
};

export type CriticalStockRow = {
  id: string;
  name: string;
  unit: string;
  stockMilli: number;
  minStockMilli: number;
};

export type StockMovementRow = {
  id: string;
  type: 'sale' | 'return' | 'adjustment_in' | 'adjustment_out' | 'initial';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  reason: string | null;
  note: string | null;
  businessDate: string;
  createdAt: string;
};

export type AdjustmentReason =
  | 'restock'
  | 'rusak'
  | 'hilang'
  | 'koreksi'
  | 'stok opname'
  | 'lainnya';

export type BootstrapState = {
  onboardingCompleted: boolean;
  onboardingStep: 1 | 2 | 3;
  pinEnabled: boolean;
  checklistDismissed: boolean;
  profileName: string | null;
  profileBusinessType: BusinessProfile['businessType'] | null;
};

export type BusinessProfile = {
  id: number;
  name: string;
  businessType: 'retail' | 'warung_kelontong' | 'fnb' | 'jasa' | 'grosir' | 'lainnya';
  address: string | null;
  phone: string | null;
  receiptFooter: string;
  createdAt: string;
  updatedAt: string;
};

export type PinState = {
  enabled: boolean;
  hash: string | null;
  salt: string | null;
  iterations: number;
  algoVersion: number;
  failedAttempts: number;
  lockUntil: string | null;
};
