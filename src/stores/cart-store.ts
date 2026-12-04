import { create } from 'zustand';

import { asRupiah } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
import type { CartLine, DiscountInput, PosProduct } from '@/features/sales/types';

type CartState = {
  lines: CartLine[];
  discount: DiscountInput | null;
  addProduct: (product: PosProduct) => void;
  setQty: (productId: string, qtyMilli: number) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  setDiscount: (discount: DiscountInput | null) => void;
};

export const useCartStore = create<CartState>((set) => ({
  lines: [],
  discount: null,
  addProduct: (product) =>
    set((state) => {
      const existing = state.lines.find((line) => line.productId === product.id);
      if (existing) {
        return {
          lines: state.lines.map((line) =>
            line.productId === product.id
              ? { ...line, qtyMilli: asQtyMilli(line.qtyMilli + 1000) }
              : line,
          ),
        };
      }

      return {
        lines: [
          ...state.lines,
          {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            unit: product.unit,
            unitPrice: asRupiah(product.sellPrice),
            qtyMilli: asQtyMilli(1000),
            trackStock: product.trackStock,
            stockAtAddMilli: product.stockMilli,
          },
        ],
      };
    }),
  setQty: (productId, qtyMilli) =>
    set((state) => {
      if (!Number.isInteger(qtyMilli) || qtyMilli <= 0) return state;
      return {
        lines: state.lines.map((line) =>
          line.productId === productId ? { ...line, qtyMilli: asQtyMilli(qtyMilli) } : line,
        ),
      };
    }),
  removeLine: (productId) =>
    set((state) => {
      const lines = state.lines.filter((line) => line.productId !== productId);
      return { lines, discount: lines.length === 0 ? null : state.discount };
    }),
  clear: () => set({ lines: [], discount: null }),
  setDiscount: (discount) => set({ discount }),
}));

export const selectCartCount = (state: CartState) => state.lines.length;
