import { describe, expect, it } from '@jest/globals';

import { dateRangeForPreset } from '@/features/sales/domain/date-range';

const clock = { now: () => new Date('2026-12-03T02:00:00.000Z') };

describe('transaction date range', () => {
  it('returns today for the today preset', () => {
    expect(dateRangeForPreset('today', clock)).toEqual({
      from: '2026-12-03',
      to: '2026-12-03',
    });
  });

  it('returns seven inclusive days for 7d', () => {
    expect(dateRangeForPreset('7d', clock)).toEqual({
      from: '2026-11-27',
      to: '2026-12-03',
    });
  });

  it('returns thirty inclusive days for 30d', () => {
    expect(dateRangeForPreset('30d', clock)).toEqual({
      from: '2026-11-04',
      to: '2026-12-03',
    });
  });

  it('returns no lower bound for all', () => {
    expect(dateRangeForPreset('all', clock)).toEqual({
      from: null,
      to: '2026-12-03',
    });
  });
});
