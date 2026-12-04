import type { Rupiah } from '@/core/domain/money';
import type { QtyMilli } from '@/core/domain/quantity';

export type PaymentMethod = 'cash' | 'qris' | 'transfer';
export type TransactionStatus = 'paid' | 'partially_returned' | 'fully_returned';
export type DatePreset = 'today' | '7d' | '30d' | 'all';

export type DiscountInput = {
  type: 'nominal' | 'percent';
  value: number;
};

export type CartLine = {
  productId: string;
  name: string;
  sku: string | null;
  unit: string;
  unitPrice: Rupiah;
  qtyMilli: QtyMilli;
  trackStock: boolean;
  stockAtAddMilli: number;
};

export type CartTotals = {
  subtotal: Rupiah;
  discountAmount: Rupiah;
  total: Rupiah;
  shares: Map<string, Rupiah>;
};

export type PosProduct = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  categoryName: string | null;
  sellPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
};

export type PosProductFilters = {
  search: string;
  categoryId: string | null;
};

export type PosCategory = {
  id: string;
  name: string;
};

export type TransactionFilters = {
  search: string;
  datePreset: DatePreset;
  paymentMethod: PaymentMethod | 'all';
  status: TransactionStatus | 'all';
};

export type TransactionListRow = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  total: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  itemCount: number;
};

export type TransactionItemDetail = {
  id: string;
  productId: string | null;
  productName: string;
  sku: string | null;
  unit: string;
  qtyMilli: number;
  unitPrice: number;
  lineSubtotal: number;
  discountShare: number;
  lineTotal: number;
  returnedQtyMilli: number;
  refundedAmount: number;
};

export type ReturnSummary = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  totalRefund: number;
  refundMethod: PaymentMethod;
};

export type TransactionDetail = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  subtotal: number;
  discountType: 'nominal' | 'percent' | null;
  discountValue: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  cashReceived: number | null;
  changeAmount: number;
  status: TransactionStatus;
  itemCount: number;
  items: TransactionItemDetail[];
  returns: ReturnSummary[];
};

export type ReturnItemDetail = {
  id: string;
  transactionItemId: string;
  productId: string | null;
  productName: string;
  unit: string;
  qtyMilli: number;
  refundAmount: number;
};

export type ReturnDetail = {
  id: string;
  number: string;
  transactionId: string;
  transactionNumber: string;
  businessDate: string;
  createdAt: string;
  refundMethod: PaymentMethod;
  totalRefund: number;
  reason: string | null;
  items: ReturnItemDetail[];
};

export type ReceiptProfile = {
  name: string;
  address: string | null;
  phone: string | null;
  receiptFooter: string;
};

export type SaleReceiptData = {
  transaction: TransactionDetail;
  profile: ReceiptProfile;
};

export type ReturnReceiptData = {
  return: ReturnDetail;
  profile: ReceiptProfile;
};

export type TransactionCursor = {
  createdAt: string;
  id: string;
};
