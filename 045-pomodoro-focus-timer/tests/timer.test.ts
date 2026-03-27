import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PomodoroTimer } from '../src/timer';

describe('PomodoroTimer', () => {
    let timer: PomodoroTimer;

    beforeEach(() => {
        vi.useFakeTimers();
        timer = new PomodoroTimer();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should initialize with default settings', () => {
        expect(timer.getTimeLeft()).toBe(25 * 60 * 1000);
        expect(timer.getState()).toBe('FOCUS');
        expect(timer.getIsRunning()).toBe(false);
    });

    it('should count down when started', () => {
        timer.start();
        vi.advanceTimersByTime(1000);
        expect(timer.getTimeLeft()).toBe(25 * 60 * 1000 - 1000);
    });

    it('should pause correctly', () => {
        timer.start();
        vi.advanceTimersByTime(1000);
        timer.pause();
        vi.advanceTimersByTime(1000);
        expect(timer.getTimeLeft()).toBe(25 * 60 * 1000 - 1000);
    });

    it('should complete when time reaches zero', () => {
        timer.start();
        const onComplete = vi.fn();
        timer.onComplete = onComplete;

        vi.advanceTimersByTime(25 * 60 * 1000 + 1000);

        expect(timer.getTimeLeft()).toBe(0);
        expect(onComplete).toHaveBeenCalled();
        expect(timer.getIsRunning()).toBe(false);
    });

    it('should handle reset', () => {
        timer.start();
        vi.advanceTimersByTime(5000);
        timer.reset();
        expect(timer.getTimeLeft()).toBe(25 * 60 * 1000);
        expect(timer.getIsRunning()).toBe(false);
    });

    it('should handle rapid start/pause toggling', () => {
        timer.start();
        timer.pause();
        timer.start();
        vi.advanceTimersByTime(1000);
        expect(timer.getTimeLeft()).toBe(25 * 60 * 1000 - 1000);
    });
});
