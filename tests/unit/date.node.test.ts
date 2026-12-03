import { describe, expect, it } from '@jest/globals';

import {
  formatDateID,
  formatDateTimeID,
  isValidBusinessDate,
  nowBusinessDate,
} from '@/core/domain/date';

const clock = { now: () => new Date('2026-12-03T17:30:00.000Z') };

describe('date domain', () => {
  it('uses the local business date', () => {
    expect(nowBusinessDate(clock)).toBe('2026-12-04');
  });

  it('formats date and time in indonesian', () => {
    expect(formatDateID('2026-12-03T07:05:00.000Z')).toBe('03 Des 2026');
    expect(formatDateTimeID('2026-12-03T07:05:00.000Z')).toBe('03 Des 2026, 14:05');
  });

  it('validates business date format', () => {
    expect(isValidBusinessDate('2026-12-03')).toBe(true);
    expect(isValidBusinessDate('2026-02-30')).toBe(false);
    expect(isValidBusinessDate('03-12-2026')).toBe(false);
  });
});
