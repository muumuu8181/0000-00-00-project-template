import { describe, it, expect } from 'vitest';
import { quantize } from '../src/utils/quantization';

describe('Quantization', () => {
  it('returns empty array for empty image data', () => {
    const data = new Uint8ClampedArray(0);
    // Provide a mock if needed, or rely on jsdom
    const imageData = { width: 0, height: 0, data } as unknown as ImageData;
    expect(quantize(imageData, 5)).toEqual([]);
  });

  it('returns single color for solid image', () => {
    // 2x1 red image
    const data = new Uint8ClampedArray([
      255, 0, 0, 255,
      255, 0, 0, 255
    ]);
    const imageData = { width: 2, height: 1, data } as unknown as ImageData;
    const result = quantize(imageData, 2);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('returns distinct colors', () => {
    // Red, Green, Blue, Red
    const data = new Uint8ClampedArray([
      255, 0, 0, 255,
      0, 255, 0, 255,
      0, 0, 255, 255,
      255, 0, 0, 255
    ]);
    const imageData = { width: 4, height: 1, data } as unknown as ImageData;
    const result = quantize(imageData, 3);
    // We expect buckets for Red, Green, Blue
    expect(result.length).toBeGreaterThanOrEqual(2);
  });
});
