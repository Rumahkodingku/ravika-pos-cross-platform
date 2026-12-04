const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bytesToBase64(bytes: Uint8Array): string {
  let output = '';

  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index] ?? 0;
    const second = bytes[index + 1];
    const third = bytes[index + 2];

    output += alphabet[first >> 2];
    output += alphabet[((first & 0x03) << 4) | ((second ?? 0) >> 4)];

    if (second === undefined) {
      output += '==';
      break;
    }

    output += alphabet[((second & 0x0f) << 2) | ((third ?? 0) >> 6)];

    if (third === undefined) {
      output += '=';
      break;
    }

    output += alphabet[third & 0x3f];
  }

  return output;
}

export function base64ToBytes(value: string): Uint8Array {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value) || value.length % 4 !== 0) {
    throw new Error('Base64 tidak valid');
  }

  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array((value.length / 4) * 3 - padding);
  let offset = 0;

  for (let index = 0; index < value.length; index += 4) {
    const chunk = [0, 1, 2, 3].map((part) => {
      const character = value[index + part];
      if (character === '=' || character === undefined) return 0;
      return alphabet.indexOf(character);
    });

    bytes[offset++] = (chunk[0]! << 2) | (chunk[1]! >> 4);
    if (offset < bytes.length) bytes[offset++] = ((chunk[1]! & 0x0f) << 4) | (chunk[2]! >> 2);
    if (offset < bytes.length) bytes[offset++] = ((chunk[2]! & 0x03) << 6) | chunk[3]!;
  }

  return bytes;
}
