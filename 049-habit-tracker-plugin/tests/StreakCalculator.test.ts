import { describe, it, expect } from 'vitest';
import { StreakCalculator } from '../src/core/StreakCalculator';

describe('StreakCalculator', () => {
  it('should return 0 for empty dates', () => {
    const result = StreakCalculator.calculate([]);
    expect(result.currentStreak).toBe(0);
    expect(result.maxStreak).toBe(0);
  });

  it('should calculate streak for single date', () => {
    const result = StreakCalculator.calculate(['2024-01-01']);
    expect(result.maxStreak).toBe(1);
    expect(result.totalCompletions).toBe(1);
  });

  it('should calculate streak for consecutive dates', () => {
    const dates = ['2024-01-01', '2024-01-02', '2024-01-03'];
    const result = StreakCalculator.calculate(dates);
    expect(result.maxStreak).toBe(3);
    // Without 'today', current streak is relative to last completion
    expect(result.currentStreak).toBe(3);
  });

  it('should break streak on missing day', () => {
    const dates = ['2024-01-01', '2024-01-03'];
    const result = StreakCalculator.calculate(dates);
    expect(result.maxStreak).toBe(1);
    // current streak relative to last completion (03) is 1
    expect(result.currentStreak).toBe(1);
  });

  it('should calculate current streak relative to today', () => {
    const dates = ['2024-01-01', '2024-01-02'];

    // Case 1: Streak active today (last completion yesterday)
    const todayActive = '2024-01-03T10:00:00.000Z'; // Time shouldn't matter with split('T')[0] logic
    const result1 = StreakCalculator.calculate(dates, todayActive);
    expect(result1.currentStreak).toBe(2);

    // Case 2: Streak broken today (last completion 2 days ago)
    const todayBroken = '2024-01-04T10:00:00.000Z';
    const result2 = StreakCalculator.calculate(dates, todayBroken);
    expect(result2.currentStreak).toBe(0);

    // Case 3: Completed today
    const datesWithToday = [...dates, '2024-01-03'];
    const result3 = StreakCalculator.calculate(datesWithToday, '2024-01-03');
    expect(result3.currentStreak).toBe(3);
  });

  it('should handle duplicates', () => {
      const dates = ['2024-01-01', '2024-01-01', '2024-01-02'];
      const result = StreakCalculator.calculate(dates);
      expect(result.maxStreak).toBe(2);
      expect(result.totalCompletions).toBe(2); // Unique dates
  });
});
