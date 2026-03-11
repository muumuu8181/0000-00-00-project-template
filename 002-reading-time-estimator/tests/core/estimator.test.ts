import { describe, it, expect } from 'vitest';
import { calculateReadingTime, updateWpm } from '../../src/core/estimator';

describe('Core Logic', () => {
  it('should calculate reading time for normal text', () => {
    // Standard text: "word ".repeat(200) -> 200 words. WPM 200. Min 1.
    const text = 'hello '.repeat(200);
    const result = calculateReadingTime(text, 200, false);
    expect(result.minutes).toBe(1);
    expect(result.wordCount).toBe(200);
  });

  it('should handle empty text', () => {
    const result = calculateReadingTime('', 200);
    expect(result.minutes).toBe(0);
    expect(result.wordCount).toBe(0);
  });

  it('should handle complexity adjustment (harder)', () => {
    // "complicated ".repeat(200). 'complicated' is 11 chars.
    // Base 5. 11 -> +0.6 diff -> 1.6 complexity.
    // WPM 200 / 1.6 = 125.
    // 200 words / 125 = 1.6 -> ceil 2.
    const text = 'complicated '.repeat(200);
    const result = calculateReadingTime(text, 200, true);
    expect(result.complexityScore).toBeGreaterThan(1);
    expect(result.minutes).toBe(2);
  });

  it('should handle complexity adjustment (easier)', () => {
    // "a ".repeat(200). 'a' is 1 char.
    // Base 5. 1 -> -0.4 diff -> 0.6 complexity.
    // WPM 200 / 0.6 = 333.
    // 200 words / 333 = 0.6 -> ceil 1.
    const text = 'a '.repeat(200);
    const result = calculateReadingTime(text, 200, true);
    expect(result.complexityScore).toBeLessThan(1);
    expect(result.minutes).toBe(1); // Still min 1 but technically easier
  });

  it('should handle edge cases (lots of whitespace)', () => {
    const text = '   word   '.repeat(50);
    const result = calculateReadingTime(text, 200, false);
    expect(result.wordCount).toBe(50);
  });

  it('should update WPM correctly', () => {
    // Current 200, Session 300. 0.9*200 + 0.1*300 = 180 + 30 = 210.
    const newWpm = updateWpm(200, 300);
    expect(newWpm).toBe(210);
  });

  it('should ignore outliers', () => {
    // Too fast
    expect(updateWpm(200, 2000)).toBe(200);
    // Too slow
    expect(updateWpm(200, 10)).toBe(200);
  });
});
