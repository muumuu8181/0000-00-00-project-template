import { describe, it, expect } from 'vitest';
import { formatBytes, generateSparkline } from '../src/utils';

describe('formatBytes', () => {
  it('should format bytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
    expect(formatBytes(1073741824)).toBe('1 GB');
  });
});

describe('generateSparkline', () => {
  it('should generate sparkline', () => {
    expect(generateSparkline([0], 100)).toBe(' ');
    expect(generateSparkline([100], 100)).toBe('█');
    // 50 / (100/7) = 3.5 -> 3
    expect(generateSparkline([50], 100)).toBe('▄');
  });

  it('should handle array', () => {
      // 0, 50, 100
      expect(generateSparkline([0, 50, 100], 100)).toBe(' ▄█');
  });
});
