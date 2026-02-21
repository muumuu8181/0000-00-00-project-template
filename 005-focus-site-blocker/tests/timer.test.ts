import { describe, it, expect } from 'vitest';
import { calculateRemainingTime, createTimerState } from '../src/lib/timer';
import { TimerStatus } from '../src/lib/constants';

describe('Timer Logic', () => {
  it('should calculate remaining time correctly', () => {
    const now = Date.now();
    const endTime = now + 10000; // 10 seconds later
    expect(calculateRemainingTime(endTime)).toBe(10);
  });

  it('should return 0 if time has passed', () => {
    const now = Date.now();
    const endTime = now - 1000; // 1 second ago
    expect(calculateRemainingTime(endTime)).toBe(0);
  });

  it('should create timer state correctly', () => {
    const duration = 60;
    const state = createTimerState(TimerStatus.RUNNING, duration);

    expect(state.status).toBe(TimerStatus.RUNNING);
    expect(state.remainingTime).toBe(duration);
    expect(state.startTime).toBeDefined();
    expect(state.endTime).toBeDefined();

    // Check if endTime is roughly start + duration
    if (state.startTime && state.endTime) {
        expect(state.endTime - state.startTime).toBe(duration * 1000);
    }
  });
});
