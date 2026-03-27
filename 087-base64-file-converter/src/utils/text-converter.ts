import { Buffer } from 'buffer';

export enum TextEncoding {
  Base64 = 'Base64',
  Hex = 'Hex',
  URL = 'URL',
}

export function encodeText(text: string, encoding: TextEncoding): string {
  if (!text) return '';
  try {
    switch (encoding) {
      case TextEncoding.Base64:
        return Buffer.from(text, 'utf-8').toString('base64');
      case TextEncoding.Hex:
        return Buffer.from(text, 'utf-8').toString('hex');
      case TextEncoding.URL:
        return encodeURIComponent(text);
      default:
        throw new Error(`Unsupported encoding: ${encoding}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Encoding failed: ${error.message}`);
    }
    throw new Error('Encoding failed');
  }
}

export function decodeText(text: string, encoding: TextEncoding): string {
  if (!text) return '';
  try {
    switch (encoding) {
      case TextEncoding.Base64:
        return Buffer.from(text, 'base64').toString('utf-8');
      case TextEncoding.Hex:
        return Buffer.from(text, 'hex').toString('utf-8');
      case TextEncoding.URL:
        return decodeURIComponent(text);
      default:
        throw new Error(`Unsupported encoding: ${encoding}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Decoding failed: ${error.message}`);
    }
    throw new Error('Decoding failed');
  }
}
