import { describe, it, expect } from 'vitest';
import { formatTime, validateTimezone, getOffset } from '../src/utils/time';

describe('Time Utilities', () => {
  it('should validate timezones correctly', () => {
    expect(validateTimezone('Asia/Tokyo')).toBe(true);
    expect(validateTimezone('America/New_York')).toBe(true);
    expect(validateTimezone('Foo/Bar')).toBe(false);
  });

  it('should format time correctly for Tokyo', () => {
    const date = new Date('2023-01-01T12:00:00Z'); // 12:00 UTC
    // Tokyo is +9, so 21:00 on Jan 1st
    const formatted = formatTime(date, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm');
    expect(formatted).toBe('2023-01-01 21:00');
  });

  it('should format time correctly for New York (Winter)', () => {
    // Winter (EST) is UTC-5
    const date = new Date('2023-01-01T12:00:00Z');
    const formatted = formatTime(date, 'America/New_York', 'yyyy-MM-dd HH:mm');
    expect(formatted).toBe('2023-01-01 07:00');
  });

  it('should format time correctly for New York (Summer)', () => {
    // Summer (EDT) is UTC-4
    const date = new Date('2023-07-01T12:00:00Z');
    const formatted = formatTime(date, 'America/New_York', 'yyyy-MM-dd HH:mm');
    expect(formatted).toBe('2023-07-01 08:00');
  });

  it('should get correct offset for Tokyo', () => {
    // Tokyo does not observe DST, always +09:00
    const offset = getOffset('Asia/Tokyo');
    expect(offset).toBe('+09:00');
  });

  it('should handle invalid timezone in formatTime', () => {
      const date = new Date();
      expect(() => formatTime(date, 'Invalid/Timezone')).toThrow();
  });
});
