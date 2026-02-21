import { describe, it, expect } from 'vitest';
import { formatTime, getTimezoneOffset } from '../src/utils/time';

describe('Time Utils', () => {
  it('formats time correctly in Tokyo', () => {
    const date = new Date('2024-01-01T12:00:00Z'); // UTC
    // Tokyo is +9
    // 12 + 9 = 21:00
    const formatted = formatTime(date, 'Asia/Tokyo', 'HH:mm');
    expect(formatted).toBe('21:00');
  });

  it('formats time correctly in New York (Winter)', () => {
    const date = new Date('2024-01-01T12:00:00Z');
    // NY is -5 (Winter)
    // 12 - 5 = 07:00
    const formatted = formatTime(date, 'America/New_York', 'HH:mm');
    expect(formatted).toBe('07:00');
  });

  it('calculates offset correctly', () => {
    const date = new Date('2024-01-01T12:00:00Z');
    const offset = getTimezoneOffset('Asia/Tokyo', date);
    expect(offset).toBe('+09:00');
  });

  it('handles invalid timezone gracefully', () => {
    const date = new Date();
    // Use an explicitly invalid IANA string
    const formatted = formatTime(date, 'Invalid/Zone');
    expect(formatted).toBe('Invalid Timezone');
  });
});
