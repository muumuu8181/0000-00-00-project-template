import { describe, it, expect } from 'vitest';
import { calculateStreak } from './utils';
import { Log } from './db';
import { format, subDays } from 'date-fns';

describe('calculateStreak', () => {
  it('returns 0 for no logs', () => {
    expect(calculateStreak(1, [])).toBe(0);
    expect(calculateStreak(1, undefined)).toBe(0);
  });

  it('returns 1 if done today', () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const logs: Log[] = [{ habitId: 1, date: today, status: 'completed' }];
    expect(calculateStreak(1, logs)).toBe(1);
  });

  it('returns 1 if done yesterday but not today', () => {
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
    const logs: Log[] = [{ habitId: 1, date: yesterday, status: 'completed' }];
    expect(calculateStreak(1, logs)).toBe(1);
  });

  it('returns 2 if done yesterday and today', () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
    const logs: Log[] = [
      { habitId: 1, date: today, status: 'completed' },
      { habitId: 1, date: yesterday, status: 'completed' }
    ];
    expect(calculateStreak(1, logs)).toBe(2);
  });

  it('returns 0 if skipped yesterday and today', () => {
    const dayBeforeYesterday = format(subDays(new Date(), 2), 'yyyy-MM-dd');
    const logs: Log[] = [{ habitId: 1, date: dayBeforeYesterday, status: 'completed' }];
    expect(calculateStreak(1, logs)).toBe(0);
  });
});
