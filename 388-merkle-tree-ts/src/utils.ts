/**
 * Computes the SHA-256 hash of the input data using the Web Crypto API.
 * @param data The input data as a Uint8Array.
 * @returns A Promise that resolves to the SHA-256 hash as a Uint8Array.
 */
export async function sha256(data: Uint8Array): Promise<Uint8Array> {
  // Cast to unknown then BufferSource to satisfy TS strictness regarding SharedArrayBuffer
  const hashBuffer = await crypto.subtle.digest('SHA-256', data as unknown as BufferSource);
  return new Uint8Array(hashBuffer);
}

/**
 * Converts a Uint8Array to a hex string.
 * @param buffer The buffer to convert.
 * @returns The hex string representation.
 */
export function bufferToHex(buffer: Uint8Array): string {
  return Array.from(buffer)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Converts a hex string to a Uint8Array.
 * @param hex The hex string to convert.
 * @returns The Uint8Array representation.
 * @throws Error if the hex string is invalid or has an odd length.
 */
export function hexToBuffer(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) {
    throw new Error('Invalid hex string: length must be even');
  }
  const length = hex.length / 2;
  const buffer = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    const byte = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
    if (isNaN(byte)) {
      throw new Error('Invalid hex string: contains non-hex characters');
    }
    buffer[i] = byte;
  }
  return buffer;
}

/**
 * Encodes a string to a Uint8Array using UTF-8 encoding.
 * @param str The string to encode.
 * @returns The UTF-8 encoded Uint8Array.
 */
export function stringToBuffer(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}
