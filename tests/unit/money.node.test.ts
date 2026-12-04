import { describe, expect, it } from '@jest/globals';

import {
  asRupiah,
  formatIDR,
  formatIDRValue,
  parseIDRInput,
  percentOf,
  roundHalfUp,
  sumRupiah,
} from '@/core/domain/money';
import { InvariantError } from '@/core/domain/errors';

describe('money', () => {
  it('accepts integer rupiah only', () => {
    expect(asRupiah(15000)).toBe(15000);
    expect(asRupiah(0)).toBe(0);
    expect(() => asRupiah(1.5)).toThrow(InvariantError);
    expect(() => asRupiah(-1)).toThrow(InvariantError);
  });

  it('rounds half up', () => {
    expect(roundHalfUp(0.5)).toBe(1);
    expect(roundHalfUp(1.4)).toBe(1);
    expect(roundHalfUp(2.5)).toBe(3);
    expect(roundHalfUp(-2.5)).toBe(-3);
    expect(roundHalfUp(-1.4)).toBe(-1);
  });

  it('calculates percent with half up rounding', () => {
    expect(percentOf(asRupiah(10000), 10)).toBe(1000);
    expect(percentOf(asRupiah(999), 50)).toBe(500);
  });

  it('formats rupiah with indonesian separators', () => {
    expect(formatIDR(asRupiah(15000))).toBe('Rp15.000');
    expect(formatIDR(asRupiah(0))).toBe('Rp0');
    expect(formatIDR(asRupiah(1250000))).toBe('Rp1.250.000');
  });

  it('formats negative values without crashing', () => {
    expect(formatIDRValue(0)).toBe('Rp0');
    expect(formatIDRValue(-15000)).toBe('-Rp15.000');
  });

  it('parses digit-only input', () => {
    expect(parseIDRInput('15000')).toBe(15000);
    expect(parseIDRInput('0')).toBe(0);
    expect(parseIDRInput('')).toBeNull();
    expect(parseIDRInput('12a')).toBeNull();
    expect(parseIDRInput('-5')).toBeNull();
  });

  it('sums rupiah', () => {
    expect(sumRupiah([asRupiah(1000), asRupiah(2500)])).toBe(3500);
    expect(sumRupiah([])).toBe(0);
  });
});
