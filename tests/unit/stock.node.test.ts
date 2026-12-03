import { describe, expect, it } from '@jest/globals';

import { asRupiah } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
import {
  isLowStock,
  isNegativeStock,
  stockAfter,
  stockValue,
} from '@/core/domain/stock';

describe('stock domain', () => {
  it('treats stock at or below minimum as low', () => {
    expect(isLowStock(0, 0)).toBe(true);
    expect(isLowStock(5, 5)).toBe(true);
    expect(isLowStock(4, 5)).toBe(true);
    expect(isLowStock(6, 5)).toBe(false);
  });

  it('detects negative stock', () => {
    expect(isNegativeStock(-1)).toBe(true);
    expect(isNegativeStock(0)).toBe(false);
  });

  it('computes stock value with half up rounding', () => {
    expect(stockValue(1500, asRupiah(2000))).toBe(3000);
    expect(stockValue(100, asRupiah(333))).toBe(33);
    expect(stockValue(-1500, asRupiah(2000))).toBe(-3000);
  });

  it('computes stock after a movement', () => {
    expect(stockAfter(asQtyMilli(1000), 500)).toBe(1500);
    expect(stockAfter(asQtyMilli(1000), -1500)).toBe(-500);
  });
});
