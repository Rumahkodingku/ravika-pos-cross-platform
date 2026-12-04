import { describe, expect, it } from '@jest/globals';

import {
  formatDocumentNumber,
  nextSequenceFromNumber,
} from '@/features/sales/domain/document-number';

describe('document number', () => {
  it('formats with four digits', () => {
    expect(formatDocumentNumber('TRX', '20261203', 1)).toBe('TRX-20261203-0001');
    expect(formatDocumentNumber('RET', '20261203', 42)).toBe('RET-20261203-0042');
  });

  it('allows more than four digits', () => {
    expect(formatDocumentNumber('TRX', '20261203', 10_000)).toBe('TRX-20261203-10000');
  });

  it('returns one for a missing number', () => {
    expect(nextSequenceFromNumber(null, 'TRX', '20261203')).toBe(1);
  });

  it('increments the matching prefix and date only', () => {
    expect(nextSequenceFromNumber('TRX-20261203-0007', 'TRX', '20261203')).toBe(8);
    expect(nextSequenceFromNumber('TRX-20261203-0007', 'RET', '20261203')).toBe(1);
    expect(nextSequenceFromNumber('TRX-20261202-0007', 'TRX', '20261203')).toBe(1);
  });
});
