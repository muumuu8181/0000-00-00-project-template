import { describe, it, expect } from 'vitest';
import { generateIds, formatOutput, NAMESPACES } from '../src/lib/generator';

describe('Generator', () => {
  it('should generate UUID v4', () => {
    const ids = generateIds({ type: 'uuid-v4', count: 1 });
    expect(ids).toHaveLength(1);
    expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('should generate UUID v1', () => {
    const ids = generateIds({ type: 'uuid-v1', count: 1 });
    expect(ids).toHaveLength(1);
    expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-1[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('should generate UUID v7', () => {
    const ids = generateIds({ type: 'uuid-v7', count: 1 });
    expect(ids).toHaveLength(1);
    expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('should generate UUID v5', () => {
    const name = 'example.com';
    const ids = generateIds({ type: 'uuid-v5', count: 1, namespace: NAMESPACES.DNS, name });
    expect(ids).toHaveLength(1);

    // Deterministic check
    const ids2 = generateIds({ type: 'uuid-v5', count: 1, namespace: NAMESPACES.DNS, name });
    expect(ids[0]).toBe(ids2[0]);
  });

  it('should throw error for UUID v5 without name', () => {
      expect(() => generateIds({ type: 'uuid-v5', count: 1 })).toThrow('Name is required');
  });

  it('should generate NanoID', () => {
    const ids = generateIds({ type: 'nanoid', count: 1 });
    expect(ids).toHaveLength(1);
    expect(ids[0]).toHaveLength(21); // Default nanoid length
  });

  it('should generate CUID', () => {
    const ids = generateIds({ type: 'cuid', count: 1 });
    expect(ids).toHaveLength(1);
    expect(typeof ids[0]).toBe('string');
    expect(ids[0].length).toBeGreaterThan(0);
  });

  it('should respect count', () => {
    const ids = generateIds({ type: 'uuid-v4', count: 5 });
    expect(ids).toHaveLength(5);
    const unique = new Set(ids);
    expect(unique.size).toBe(5);
  });

  it('should uppercase IDs', () => {
    const ids = generateIds({ type: 'uuid-v4', count: 1, uppercase: true });
    expect(ids[0]).toMatch(/^[0-9A-F-]{36}$/);
  });

  it('should remove dashes for UUIDs', () => {
    const ids = generateIds({ type: 'uuid-v4', count: 1, noDashes: true });
    expect(ids[0]).not.toContain('-');
    expect(ids[0]).toHaveLength(32);
  });

  it('should format as array', () => {
      const ids = ['a', 'b'];
      const output = formatOutput(ids, true);
      expect(JSON.parse(output)).toEqual(ids);
  });

  it('should format as lines', () => {
      const ids = ['a', 'b'];
      const output = formatOutput(ids, false);
      expect(output).toBe('a\nb');
  });
});
