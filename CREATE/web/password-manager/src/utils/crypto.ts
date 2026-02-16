
// Crypto Utilities using Web Crypto API

// --- Constants ---
const PBKDF2_ITERATIONS = 100000;
const AES_ALGORITHM = 'AES-GCM';
const DIGEST_ALGORITHM = 'SHA-256';
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// --- Types ---
export interface EncryptedData {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  salt: Uint8Array;
}

// --- Encryption / Decryption ---

// Derive a key from a password and salt using PBKDF2
export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: PBKDF2_ITERATIONS,
      hash: DIGEST_ALGORITHM,
    },
    keyMaterial,
    { name: AES_ALGORITHM, length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Encrypt data (string) with a password
export async function encryptData(data: string, password: string): Promise<EncryptedData> {
  const salt = window.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();

  const ciphertext = await window.crypto.subtle.encrypt(
    {
      name: AES_ALGORITHM,
      iv: iv,
    },
    key,
    enc.encode(data)
  );

  return { ciphertext, iv, salt };
}

// Decrypt data with a password
export async function decryptData(encrypted: EncryptedData, password: string): Promise<string> {
  const key = await deriveKey(password, encrypted.salt);

  try {
    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: AES_ALGORITHM,
        iv: encrypted.iv,
      },
      key,
      encrypted.ciphertext
    );

    const dec = new TextDecoder();
    return dec.decode(decrypted);
  } catch (e) {
    console.error("Decryption error:", e);
    throw new Error('Decryption failed. Wrong password or corrupted data.');
  }
}

// --- Password Generation ---

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export function generateRandomPassword(options: PasswordOptions = { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true }): string {
  const charset = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  let chars = '';
  if (options.uppercase) chars += charset.uppercase;
  if (options.lowercase) chars += charset.lowercase;
  if (options.numbers) chars += charset.numbers;
  if (options.symbols) chars += charset.symbols;

  if (chars === '') return '';

  const values = new Uint32Array(options.length);
  window.crypto.getRandomValues(values);

  let result = '';
  for (let i = 0; i < options.length; i++) {
    result += chars[values[i] % chars.length];
  }
  return result;
}

// --- Base32 Implementation ---

export function base32Encode(buffer: ArrayBuffer): string {
  const length = buffer.byteLength;
  const view = new Uint8Array(buffer);
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < length; i++) {
    value = (value << 8) | view[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_CHARS[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_CHARS[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32Decode(input: string): ArrayBuffer {
  let cleaned = input.toUpperCase().replace(/=+$/, '');
  let length = cleaned.length;
  let bits = 0;
  let value = 0;
  let index = 0;
  let output = new Uint8Array((length * 5) / 8 | 0);

  for (let i = 0; i < length; i++) {
    let val = BASE32_CHARS.indexOf(cleaned[i]);
    if (val === -1) throw new Error('Invalid character in Base32 string');
    value = (value << 5) | val;
    bits += 5;
    if (bits >= 8) {
      output[index++] = (value >>> (bits - 8)) & 255;
      bits -= 8;
    }
  }

  return output.buffer;
}

// --- TOTP Implementation (RFC 6238) ---

export function generateTOTPSecret(length: number = 20): string {
    const bytes = window.crypto.getRandomValues(new Uint8Array(length));
    return base32Encode(bytes.buffer);
}

async function generateHOTP(secret: string, counter: number): Promise<string> {
    const keyBytes = base32Decode(secret);

    // Create buffer for counter (8 bytes, big-endian)
    const counterBytes = new Uint8Array(8);
    let temp = counter;
    // Note: JavaScript bitwise operations are 32-bit.
    // For timestamps > 2^32 (year 2106), we need BigInt or careful math.
    // Standard TOTP uses 30s steps, so current counter is ~ 55,000,000, which fits in 32-bit.
    // But let's be safe with division.

    // Fill the last 4 bytes (lower 32 bits)
    // In practice, for TOTP counter, the upper 4 bytes are 0 for a long time.
    for (let i = 7; i >= 0; i--) {
        counterBytes[i] = temp & 0xff;
        temp = Math.floor(temp / 256);
    }

    const key = await window.crypto.subtle.importKey(
        'raw',
        keyBytes,
        { name: 'HMAC', hash: 'SHA-1' },
        false,
        ['sign']
    );

    const signature = await window.crypto.subtle.sign(
        'HMAC',
        key,
        counterBytes
    );

    const signatureBytes = new Uint8Array(signature);
    const offset = signatureBytes[signatureBytes.length - 1] & 0xf;
    const binary =
        ((signatureBytes[offset] & 0x7f) << 24) |
        ((signatureBytes[offset + 1] & 0xff) << 16) |
        ((signatureBytes[offset + 2] & 0xff) << 8) |
        (signatureBytes[offset + 3] & 0xff);

    const otp = binary % 1000000;
    return otp.toString().padStart(6, '0');
}

export async function generateTOTP(secret: string, windowSeconds: number = 30): Promise<string> {
    const counter = Math.floor(Date.now() / 1000 / windowSeconds);
    return generateHOTP(secret, counter);
}

export async function verifyTOTP(token: string, secret: string, windowSeconds: number = 30): Promise<boolean> {
    const currentCounter = Math.floor(Date.now() / 1000 / windowSeconds);
    // Check current and previous window (to allow for slight time drift or user delay)
    const codeCurrent = await generateHOTP(secret, currentCounter);
    if (token === codeCurrent) return true;

    const codePrev = await generateHOTP(secret, currentCounter - 1);
    if (token === codePrev) return true;

    return false;
}
