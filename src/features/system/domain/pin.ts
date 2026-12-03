import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';

export const PIN_ITERATIONS = 100_000;
export const PIN_ALGO_VERSION = 1;
export const PIN_SALT_BYTES = 16;
export const PIN_HASH_BYTES = 32;

export function validatePinFormat(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export function hashPin(pin: string, salt: Uint8Array): Uint8Array {
  return pbkdf2(sha256, utf8ToBytes(pin), salt, {
    c: PIN_ITERATIONS,
    dkLen: PIN_HASH_BYTES,
  });
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index]! ^ b[index]!;
  }
  return difference === 0;
}
