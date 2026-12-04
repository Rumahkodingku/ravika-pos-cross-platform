import { describe, expect, it } from '@jest/globals';

import {
  calculateReturnCost,
  calculateReturnRefund,
  isFullyReturned,
  remainingRefundableAmount,
  remainingReturnableQty,
} from '@/features/sales/domain/return';
import type { ReturnableItem } from '@/features/sales/domain/return';

function item(overrides: Partial<ReturnableItem> = {}): ReturnableItem {
  return {
    transactionItemId: 'ti-1',
    productId: 'p-1',
    qtyMilli: 3_000,
    lineTotal: 10_000,
    lineCost: 6_000,
    returnedQtyMilli: 0,
    refundedAmount: 0,
    refundedCost: 0,
    ...overrides,
  };
}

describe('return domain', () => {
  it('calculates remaining qty and refundable amount', () => {
    expect(remainingReturnableQty(item({ returnedQtyMilli: 1_000 }))).toBe(2_000);
    expect(remainingRefundableAmount(item({ refundedAmount: 4_000 }))).toBe(6_000);
  });

  it('rounds partial refunds', () => {
    const result = calculateReturnRefund(item(), 1_000);
    expect(result.ok && result.value).toBe(3_333);
  });

  it('returns the exact remainder on the last return', () => {
    const result = calculateReturnRefund(
      item({ returnedQtyMilli: 2_000, refundedAmount: 6_667 }),
      1_000,
    );
    expect(result.ok && result.value).toBe(3_333);
  });

  it('never refunds above the remaining amount', () => {
    const result = calculateReturnRefund(
      item({ returnedQtyMilli: 2_000, refundedAmount: 9_999 }),
      1_000,
    );
    expect(result.ok && result.value).toBe(1);
  });

  it('rejects qty above remaining', () => {
    const result = calculateReturnRefund(item({ returnedQtyMilli: 2_000 }), 1_001);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('RETURN_QTY_EXCEEDED');
  });

  it('rejects zero qty', () => {
    const result = calculateReturnRefund(item(), 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('VALIDATION_FAILED');
  });

  it('calculates cost refund with the same exact remainder rule', () => {
    const partial = calculateReturnCost(item(), 1_000);
    expect(partial.ok && partial.value).toBe(2_000);

    const last = calculateReturnCost(
      item({ returnedQtyMilli: 2_000, refundedCost: 4_000 }),
      1_000,
    );
    expect(last.ok && last.value).toBe(2_000);
  });

  it('detects fully returned transactions', () => {
    expect(isFullyReturned([item({ returnedQtyMilli: 3_000 })])).toBe(true);
    expect(isFullyReturned([item({ returnedQtyMilli: 1_000 })])).toBe(false);
  });
});
