import { describe, expect, it } from '@jest/globals';

import {
  asQtyMilli,
  formatQty,
  formatSignedQty,
  multiplyMoneyByQty,
  parseQtyInput,
} from '@/core/domain/quantity';
import { asRupiah } from '@/core/domain/money';
import { InvariantError } from '@/core/domain/errors';

describe('quantity', () => {
  it('accepts a leading decimal separator', () => {
    expect(parseQtyInput(',5')).toBe(500);
    expect(parseQtyInput('.125')).toBe(125);
  });

  it('parses comma and dot decimals into milli', () => {
    expect(parseQtyInput('0,5')).toBe(500);
    expect(parseQtyInput('1.5')).toBe(1500);
    expect(parseQtyInput('3')).toBe(3000);
    expect(parseQtyInput('0,001')).toBe(1);
    expect(parseQtyInput('999999,999')).toBe(999999999);
  });

  it('rejects invalid quantity input', () => {
    expect(parseQtyInput('')).toBeNull();
    expect(parseQtyInput(',')).toBeNull();
    expect(parseQtyInput('1,2345')).toBeNull();
    expect(parseQtyInput('-1')).toBeNull();
    expect(parseQtyInput('1,2,3')).toBeNull();
    expect(parseQtyInput('abc')).toBeNull();
  });

  it('accepts integer milli only', () => {
    expect(asQtyMilli(1500)).toBe(1500);
    expect(() => asQtyMilli(1.5)).toThrow(InvariantError);
    expect(() => asQtyMilli(-1)).toThrow(InvariantError);
  });

  it('formats quantity without trailing zeros', () => {
    expect(formatQty(asQtyMilli(1500))).toBe('1,5');
    expect(formatQty(asQtyMilli(10000))).toBe('10');
    expect(formatQty(asQtyMilli(1))).toBe('0,001');
    expect(formatQty(asQtyMilli(1500), 'kg')).toBe('1,5 kg');
  });

  it('formats negative quantities', () => {
    expect(formatSignedQty(-1500, 'pcs')).toBe('-1,5 pcs');
    expect(formatSignedQty(2000)).toBe('2');
  });

  it('multiplies money by quantity with half up rounding', () => {
    expect(multiplyMoneyByQty(asRupiah(15000), asQtyMilli(500))).toBe(7500);
    expect(multiplyMoneyByQty(asRupiah(333), asQtyMilli(1))).toBe(0);
    expect(multiplyMoneyByQty(asRupiah(500), asQtyMilli(1))).toBe(1);
  });
});
