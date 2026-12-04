import { describe, expect, it } from '@jest/globals';

import { asRupiah } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
import {
  allocateDiscount,
  calculateCart,
  calculateLineSubtotal,
  calculateSubtotal,
  previewCheckout,
  validateCashPayment,
  validateDiscount,
} from '@/features/sales/domain/cart';
import type { CartLine } from '@/features/sales/types';

function line(
  productId: string,
  unitPrice: number,
  qtyMilli: number,
  stockAtAddMilli = 100_000,
  trackStock = true,
): CartLine {
  return {
    productId,
    name: `Produk ${productId}`,
    sku: null,
    unit: 'pcs',
    unitPrice: asRupiah(unitPrice),
    qtyMilli: asQtyMilli(qtyMilli),
    trackStock,
    stockAtAddMilli,
  };
}

describe('cart domain', () => {
  it('calculates line subtotal with decimal quantity', () => {
    expect(calculateLineSubtotal(line('a', 15_000, 500))).toBe(7_500);
    expect(calculateSubtotal([line('a', 15_000, 500), line('b', 10_000, 1000)])).toBe(17_500);
  });

  it('treats nominal zero as no discount', () => {
    const result = validateDiscount(asRupiah(10_000), { type: 'nominal', value: 0 });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(0);
  });

  it('calculates nominal and percent discounts', () => {
    const nominal = validateDiscount(asRupiah(45_000), { type: 'nominal', value: 5_000 });
    expect(nominal.ok && nominal.value).toBe(5_000);

    const percent = validateDiscount(asRupiah(45_000), { type: 'percent', value: 10 });
    expect(percent.ok && percent.value).toBe(4_500);
  });

  it('rejects discount above subtotal', () => {
    const result = validateDiscount(asRupiah(10_000), { type: 'nominal', value: 10_001 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('DISCOUNT_EXCEEDED');
  });

  it('rejects percent outside 1 to 100', () => {
    const zero = validateDiscount(asRupiah(10_000), { type: 'percent', value: 0 });
    const above = validateDiscount(asRupiah(10_000), { type: 'percent', value: 101 });
    expect(zero.ok).toBe(false);
    expect(above.ok).toBe(false);
  });

  it('allocates remainder from the last line backwards', () => {
    const lines = [line('a', 1_000, 1000), line('b', 2_000, 1000)];
    const shares = allocateDiscount(lines, asRupiah(1));
    expect(shares.get('a')).toBe(0);
    expect(shares.get('b')).toBe(1);
  });

  it('keeps shares summing exactly to the discount', () => {
    const lines = [line('a', 1_000, 1000), line('b', 1_000, 1000), line('c', 2_000, 1000)];
    const shares = allocateDiscount(lines, asRupiah(7));
    const sum = [...shares.values()].reduce((total, value) => total + value, 0);
    expect(sum).toBe(7);
    expect(shares.get('c')).toBeGreaterThanOrEqual(1);
  });

  it('allocates a full discount without negative totals', () => {
    const lines = [line('a', 1_000, 1000), line('b', 2_000, 1000)];
    const result = calculateCart(lines, { type: 'nominal', value: 3_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.total).toBe(0);
    expect(result.value.shares.get('a')).toBe(1_000);
    expect(result.value.shares.get('b')).toBe(2_000);
  });

  it('allocates discount around a free item', () => {
    const lines = [line('free', 0, 1000), line('paid', 5_000, 1000)];
    const result = calculateCart(lines, { type: 'nominal', value: 1_000 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.shares.get('free')).toBe(0);
    expect(result.value.shares.get('paid')).toBe(1_000);
  });

  it('validates cash payment and change', () => {
    const short = validateCashPayment(asRupiah(20_000), 15_000);
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.error.code).toBe('CASH_INSUFFICIENT');

    const exact = validateCashPayment(asRupiah(20_000), 20_000);
    expect(exact.ok && exact.value.change).toBe(0);

    const over = validateCashPayment(asRupiah(20_000), 50_000);
    expect(over.ok && over.value.change).toBe(30_000);
  });

  it('previews negative stock without blocking', () => {
    const result = previewCheckout(
      [line('a', 5_000, 2_000, 1_000), line('b', 5_000, 5_000, 1_000, false)],
      null,
      { method: 'cash', cashReceived: 35_000 },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.total).toBe(35_000);
    expect(result.value.changeAmount).toBe(0);
    expect(result.value.negativeStockLines).toEqual([
      { productId: 'a', name: 'Produk a', afterMilli: -1_000 },
    ]);
  });

  it('previews non-cash totals without cash validation', () => {
    const result = previewCheckout([line('a', 5_000, 1000)], null, {
      method: 'qris',
      cashReceived: null,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.total).toBe(5_000);
      expect(result.value.changeAmount).toBe(0);
    }
  });
});
