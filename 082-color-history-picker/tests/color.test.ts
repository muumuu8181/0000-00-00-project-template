import { describe, it, expect } from 'vitest';
import { parseColor, isValidColor } from '../src/utils/color';

describe('Color Utilities', () => {
  it('should validate correct colors', () => {
    expect(isValidColor('#fff')).toBe(true);
    expect(isValidColor('red')).toBe(true);
    expect(isValidColor('rgb(255, 0, 0)')).toBe(true);
  });

  it('should invalidate incorrect colors', () => {
    expect(isValidColor('notacolor')).toBe(false);
    expect(isValidColor('#gggggg')).toBe(false);
  });

  it('should parse hex correctly', () => {
    const result = parseColor('#ff0000');
    expect(result.isValid).toBe(true);
    expect(result.hex).toBe('#ff0000');
    expect(result.rgb).toBe('rgb(255, 0, 0)');
    expect(result.name).toBe('red');
    expect(result.tailwind).toBe('bg-[#ff0000]');
  });

  it('should parse named color correctly', () => {
    const result = parseColor('blue');
    expect(result.isValid).toBe(true);
    expect(result.hex).toBe('#0000ff');
    expect(result.name).toBe('blue');
  });

  it('should handle closest name', () => {
    // A slightly off red
    const result = parseColor('#fe0000');
    // colord names plugin with closest: true should return 'red'
    expect(result.name).toBe('red');
  });
});
