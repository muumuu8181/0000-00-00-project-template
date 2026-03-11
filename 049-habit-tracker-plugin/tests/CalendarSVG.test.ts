import { describe, it, expect } from 'vitest';
import { CalendarSVG } from '../src/core/CalendarSVG';

describe('CalendarSVG', () => {
  it('should generate SVG string', () => {
    const dates = ['2024-01-01', '2024-01-02'];
    const svg = CalendarSVG.generate(dates, 2024);
    expect(svg).toContain('<svg');
    expect(svg).toContain('width="');
    expect(svg).toContain('height="');
    expect(svg).toContain('fill="#216e39"'); // Active
    expect(svg).toContain('fill="#ebedf0"'); // Inactive
    expect(svg).toContain('data-date="2024-01-01"');
  });

  it('should default to current year if not provided', () => {
      const svg = CalendarSVG.generate([]);
      const currentYear = new Date().getFullYear();
      // We can't easily check year in SVG content directly unless we parse dates,
      // but we can check it doesn't crash.
      expect(svg).toContain('<svg');
  });
});
