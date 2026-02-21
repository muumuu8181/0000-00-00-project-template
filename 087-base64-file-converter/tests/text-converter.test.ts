import { describe, it, expect } from 'vitest';
import { encodeText, decodeText, TextEncoding } from '../src/utils/text-converter';

describe('Text Converter', () => {
  describe('encodeText', () => {
    it('should encode text to Base64', () => {
      const result = encodeText('Hello', TextEncoding.Base64);
      expect(result).toBe('SGVsbG8=');
    });

    it('should encode text to Hex', () => {
      const result = encodeText('Hello', TextEncoding.Hex);
      expect(result).toBe('48656c6c6f');
    });

    it('should encode text to URL', () => {
      const result = encodeText('Hello World', TextEncoding.URL);
      expect(result).toBe('Hello%20World');
    });

    it('should handle empty string', () => {
      const result = encodeText('', TextEncoding.Base64);
      expect(result).toBe('');
    });

    it('should throw error on unknown encoding', () => {
       expect(() => encodeText('test', 'unknown' as TextEncoding)).toThrow();
    });
  });

  describe('decodeText', () => {
    it('should decode Base64 to text', () => {
      const result = decodeText('SGVsbG8=', TextEncoding.Base64);
      expect(result).toBe('Hello');
    });

    it('should decode Hex to text', () => {
      const result = decodeText('48656c6c6f', TextEncoding.Hex);
      expect(result).toBe('Hello');
    });

    it('should decode URL to text', () => {
      const result = decodeText('Hello%20World', TextEncoding.URL);
      expect(result).toBe('Hello World');
    });

    it('should handle empty string', () => {
      const result = decodeText('', TextEncoding.Base64);
      expect(result).toBe('');
    });

    it('should handle invalid input gracefully or throw', () => {
      // Depending on implementation, some invalid base64 might just decode to garbage,
      // but URL decoding might throw URIError.
      expect(() => decodeText('%', TextEncoding.URL)).toThrow();
    });
  });
});
