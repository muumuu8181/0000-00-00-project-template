import { describe, it, expect } from 'vitest';
import { exportToCss, exportToTailwind, exportToJson } from '../src/utils/exporters';

describe('Exporters', () => {
  const colors = [{ r: 255, g: 0, b: 0 }, { r: 0, g: 0, b: 255 }];

  it('exports to CSS', () => {
    const css = exportToCss(colors);
    expect(css).toContain('--color-1: #FF0000');
    expect(css).toContain('--color-2: #0000FF');
  });

  it('exports to Tailwind', () => {
    const tw = exportToTailwind(colors);
    expect(tw).toContain('"brand-1": "#FF0000"');
    expect(tw).toContain('"brand-2": "#0000FF"');
  });

  it('exports to JSON', () => {
    const json = exportToJson(colors);
    const obj = JSON.parse(json);
    expect(obj[0].hex).toBe('#FF0000');
  });
});
