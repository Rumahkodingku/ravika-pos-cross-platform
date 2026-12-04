import { describe, expect, it } from '@jest/globals';

import {
  constantTimeEqual,
  hashPin,
  PIN_ITERATIONS,
  validatePinFormat,
} from '@/features/system/domain/pin';
import { base64ToBytes, bytesToBase64 } from '@/core/utils/base64';

const salt = new Uint8Array(16).fill(7);

describe('pin crypto', () => {
  it('accepts 4 to 6 digits only', () => {
    expect(validatePinFormat('1234')).toBe(true);
    expect(validatePinFormat('123456')).toBe(true);
    expect(validatePinFormat('123')).toBe(false);
    expect(validatePinFormat('1234567')).toBe(false);
    expect(validatePinFormat('12a4')).toBe(false);
    expect(validatePinFormat(' 1234')).toBe(false);
  });

  it('hashes deterministically with a fixed salt', () => {
    const first = hashPin('1234', salt);
    const second = hashPin('1234', salt);

    expect(PIN_ITERATIONS).toBe(100_000);
    expect(first).toHaveLength(32);
    expect(bytesToBase64(first)).toBe(bytesToBase64(second));
    expect(bytesToBase64(hashPin('4321', salt))).not.toBe(bytesToBase64(first));
  });

  it('compares constant time', () => {
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3]))).toBe(true);
    expect(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4]))).toBe(false);
    expect(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3]))).toBe(false);
  });

  it('round trips hash through base64', () => {
    const hash = hashPin('123456', salt);
    expect(base64ToBytes(bytesToBase64(hash))).toEqual(hash);
  });
});
