import { beforeEach, describe, expect, it } from '@jest/globals';

import { useCartStore } from './cart-store';
import type { PosProduct } from '@/features/sales/types';

const product: PosProduct = {
  id: 'p1',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  categoryName: null,
  sellPrice: 15_000,
  unit: 'kg',
  trackStock: true,
  stockMilli: 10_000,
  minStockMilli: 2_000,
  isFavorite: false,
};

beforeEach(() => {
  useCartStore.setState({ lines: [], discount: null });
});

describe('cart store', () => {
  it('adds a product and merges repeated taps', () => {
    const store = useCartStore.getState();
    store.addProduct(product);
    store.addProduct(product);

    const line = useCartStore.getState().lines[0]!;
    expect(line.qtyMilli).toBe(2_000);
    expect(line.name).toBe('Gula Pasir');
    expect(line.unitPrice).toBe(15_000);
  });

  it('updates decimal quantity and ignores invalid values', () => {
    useCartStore.getState().addProduct(product);
    useCartStore.getState().setQty('p1', 500);
    expect(useCartStore.getState().lines[0]!.qtyMilli).toBe(500);

    useCartStore.getState().setQty('p1', 0);
    expect(useCartStore.getState().lines[0]!.qtyMilli).toBe(500);
  });

  it('clears discount when the last line is removed', () => {
    useCartStore.getState().addProduct(product);
    useCartStore.getState().setDiscount({ type: 'nominal', value: 1_000 });
    useCartStore.getState().removeLine('p1');

    expect(useCartStore.getState().lines).toEqual([]);
    expect(useCartStore.getState().discount).toBeNull();
  });

  it('clears all cart state', () => {
    useCartStore.getState().addProduct(product);
    useCartStore.getState().setDiscount({ type: 'percent', value: 10 });
    useCartStore.getState().clear();

    expect(useCartStore.getState().lines).toEqual([]);
    expect(useCartStore.getState().discount).toBeNull();
  });
});
