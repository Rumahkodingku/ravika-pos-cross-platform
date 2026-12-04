import { describe, expect, it } from '@jest/globals';

import { productFormSchema } from '@/features/catalog/schemas/product.schema';

const valid = {
  name: 'Gula Pasir',
  sku: '',
  categoryId: '',
  sellPrice: '15000',
  costPrice: '0',
  unit: 'pcs',
  trackStock: true,
  stockInitial: '10',
  minStock: '2',
  isFavorite: false,
  isActive: true,
};

describe('product form schema', () => {
  it('accepts a complete product', () => {
    expect(productFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects empty names and SKU over 50 characters', () => {
    expect(productFormSchema.safeParse({ ...valid, name: ' ' }).success).toBe(false);
    expect(productFormSchema.safeParse({ ...valid, sku: 'x'.repeat(51) }).success).toBe(false);
  });

  it('rejects non-numeric prices and invalid quantities', () => {
    expect(productFormSchema.safeParse({ ...valid, sellPrice: '15.000' }).success).toBe(false);
    expect(productFormSchema.safeParse({ ...valid, sellPrice: '-1' }).success).toBe(false);
    expect(productFormSchema.safeParse({ ...valid, stockInitial: '1,2345' }).success).toBe(false);
  });

  it('accepts decimal stock quantities', () => {
    expect(productFormSchema.safeParse({ ...valid, stockInitial: '1,5', minStock: '0,5' }).success).toBe(true);
  });

  it('allows empty initial and minimum stock', () => {
    expect(
      productFormSchema.safeParse({ ...valid, stockInitial: '', minStock: '' }).success,
    ).toBe(true);
  });
});
