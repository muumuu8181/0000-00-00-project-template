import { describe, it, expect } from 'vitest';
import { calculateNextReview } from '../../../../CREATE/web/app/src/utils/sm2';

describe('SM-2 Algorithm', () => {
  it('should reset interval on incorrect answer (quality < 3)', () => {
    const result = calculateNextReview(2, 5, 2.5, 10);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(0);
  });

  it('should increase interval on first correct answer (n=0)', () => {
    const result = calculateNextReview(4, 0, 2.5, 1);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
  });

  it('should increase interval on second correct answer (n=1)', () => {
    const result = calculateNextReview(4, 1, 2.5, 1);
    expect(result.interval).toBe(6);
    expect(result.repetitions).toBe(2);
  });

  it('should increase interval based on EF for n>1', () => {
    // 6 * 2.5 = 15
    const result = calculateNextReview(4, 2, 2.5, 6);
    expect(result.interval).toBe(15);
    expect(result.repetitions).toBe(3);
  });
});
