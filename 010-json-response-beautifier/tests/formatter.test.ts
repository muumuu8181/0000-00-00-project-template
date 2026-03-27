import { describe, it, expect } from 'vitest';
import { format } from '../src/utils/formatter';

describe('format', () => {
  it('should format JSON', () => {
    const json = '{"key":"value"}';
    const expected = '{\n  "key": "value"\n}';
    expect(format(json, 'json')).toBe(expected);
  });

  it('should format JSON5', () => {
    const json = '{key:"value"}';
    const expected = '{\n  "key": "value"\n}';
    expect(format(json, 'json')).toBe(expected);
  });

  it('should format XML', () => {
    const xml = '<root><child>value</child></root>';
    // This expectation assumes specific formatting logic (2 spaces, newlines)
    const expected = '<root>\n  <child>value</child>\n</root>';
    expect(format(xml, 'xml')).toBe(expected);
  });

  it('should handle XML with attributes', () => {
    const xml = '<root id="1"><child>value</child></root>';
    const expected = '<root id="1">\n  <child>value</child>\n</root>';
    expect(format(xml, 'xml')).toBe(expected);
  });
});
