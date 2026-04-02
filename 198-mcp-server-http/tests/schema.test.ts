import { describe, it, expect } from 'vitest';
import { HttpRequestSchema } from '../src/schemas.js';

describe('HttpRequestSchema', () => {
  it('should validate valid requests', () => {
    const valid = {
      url: 'https://example.com',
      method: 'GET',
    };
    expect(HttpRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('should validate with headers and body', () => {
    const valid = {
      url: 'https://example.com',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { foo: 'bar' },
    };
    expect(HttpRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('should reject invalid URL', () => {
    const invalid = {
      url: 'not-a-url',
      method: 'GET',
    };
    expect(HttpRequestSchema.safeParse(invalid).success).toBe(false);
  });

  it('should reject invalid method', () => {
    const invalid = {
      url: 'https://example.com',
      method: 'INVALID',
    };
    expect(HttpRequestSchema.safeParse(invalid).success).toBe(false);
  });
});
