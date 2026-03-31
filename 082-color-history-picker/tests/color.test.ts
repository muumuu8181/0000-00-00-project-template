import { describe, it, expect } from 'vitest';
import { getColorInfo, isValidColor } from '../src/utils/color';

describe('isValidColor', () => {
  it('should return true for valid hex', () => {
    expect(isValidColor('#ff0000')).toBe(true);
  });
  it('should return true for valid rgb', () => {
    expect(isValidColor('rgb(255, 0, 0)')).toBe(true);
  });
  it('should return true for valid name', () => {
    expect(isValidColor('red')).toBe(true);
  });
  it('should return false for invalid color', () => {
    expect(isValidColor('invalid-color')).toBe(false);
  });
});

describe('getColorInfo', () => {
  it('should return correct info for red', () => {
    const info = getColorInfo('red');
    expect(info).toBeDefined();
    expect(info!.hex).toBe('#ff0000');
    expect(info!.rgb).toBe('rgb(255, 0, 0)');
    expect(info!.name).toBe('red');
  });

  it('should handle hex input', () => {
    const info = getColorInfo('#00ff00');
    expect(info).toBeDefined();
    expect(info!.hex).toBe('#00ff00');
    expect(info!.name).toBe('lime');
  });

  it('should return null for invalid input', () => {
    expect(getColorInfo('notacolor')).toBeNull();
  });
});
