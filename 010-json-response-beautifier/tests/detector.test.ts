import { describe, it, expect } from 'vitest';
import { detectFormat } from '../src/utils/detector';

describe('detectFormat', () => {
  it('should detect valid JSON object', () => {
    expect(detectFormat('{"key": "value"}')).toBe('json');
  });

  it('should detect valid JSON array', () => {
    expect(detectFormat('[1, 2, 3]')).toBe('json');
  });

  it('should detect valid XML', () => {
    expect(detectFormat('<root><child>value</child></root>')).toBe('xml');
  });

  it('should detect XML with declaration', () => {
    expect(detectFormat('<?xml version="1.0"?><root></root>')).toBe('xml');
  });

  it('should return null for plain text', () => {
    expect(detectFormat('Hello World')).toBe(null);
  });

  it('should return null for HTML', () => {
    expect(detectFormat('<!DOCTYPE html><html><body></body></html>')).toBe(
      null,
    );
  });

  it('should detect JSON5 (unquoted keys)', () => {
    expect(detectFormat('{key: "value"}')).toBe('json');
  });
});
