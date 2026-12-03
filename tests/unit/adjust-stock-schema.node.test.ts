import { describe, expect, it } from '@jest/globals';

import { adjustStockSchema } from '@/features/inventory/services/stock.service';

const valid = {
  productId: 'p1',
  direction: 'out' as const,
  qtyMilli: 1500,
  reason: 'rusak' as const,
  note: null,
};

describe('adjust stock command schema', () => {
  it('accepts a valid adjustment', () => {
    expect(adjustStockSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects zero and negative quantities', () => {
    expect(adjustStockSchema.safeParse({ ...valid, qtyMilli: 0 }).success).toBe(false);
    expect(adjustStockSchema.safeParse({ ...valid, qtyMilli: -1 }).success).toBe(false);
  });

  it('rejects stok awal as a manual reason', () => {
    expect(
      adjustStockSchema.safeParse({ ...valid, reason: 'stok awal' }).success,
    ).toBe(false);
  });

  it('rejects notes over 200 characters', () => {
    expect(adjustStockSchema.safeParse({ ...valid, note: 'x'.repeat(201) }).success).toBe(false);
  });
});
