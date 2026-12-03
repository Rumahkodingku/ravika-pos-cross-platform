import { describe, expect, it } from '@jest/globals';

import { normalizeSku } from '@/features/catalog/domain/sku';

describe('sku', () => {
  it('trims whitespace', () => {
    expect(normalizeSku('  ABC-1  ')).toBe('ABC-1');
  });

  it('returns null for empty values', () => {
    expect(normalizeSku('')).toBeNull();
    expect(normalizeSku('   ')).toBeNull();
    expect(normalizeSku(null)).toBeNull();
    expect(normalizeSku(undefined)).toBeNull();
  });

  it('preserves case', () => {
    expect(normalizeSku('AbC')).toBe('AbC');
  });
});
