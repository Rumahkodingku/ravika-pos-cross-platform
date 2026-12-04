import { describe, expect, it } from '@jest/globals';

import { base64ToBytes, bytesToBase64 } from '@/core/utils/base64';

describe('base64', () => {
  it('encodes known byte sequences', () => {
    expect(bytesToBase64(new Uint8Array([]))).toBe('');
    expect(bytesToBase64(new Uint8Array([0]))).toBe('AA==');
    expect(bytesToBase64(new Uint8Array([255]))).toBe('/w==');
    expect(bytesToBase64(new Uint8Array([0, 1, 2]))).toBe('AAEC');
    expect(bytesToBase64(new Uint8Array([0, 1, 2, 3]))).toBe('AAECAw==');
  });

  it('round trips every length from 0 to 32', () => {
    for (let length = 0; length <= 32; length += 1) {
      const bytes = new Uint8Array(length);
      for (let index = 0; index < length; index += 1) bytes[index] = (index * 37) % 256;
      expect(base64ToBytes(bytesToBase64(bytes))).toEqual(bytes);
    }
  });
});
