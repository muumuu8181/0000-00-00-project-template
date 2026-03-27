import { describe, it, expect } from 'vitest';
import { StreakTracker } from '../src/store';
import moment from 'moment';

describe('StreakTracker', () => {
    it('should return 0 for empty sessions', () => {
        const tracker = new StreakTracker();
        expect(tracker.calculateStreak()).toBe(0);
    });

    it('should calculate streak of 1 for today', () => {
        const tracker = new StreakTracker();
        const today = moment();
        tracker.addSession({
            startTime: today.valueOf(),
            endTime: today.valueOf() + 1000,
            duration: 25,
            context: 'test',
            type: 'FOCUS'
        });
        expect(tracker.calculateStreak()).toBe(1);
    });

    it('should calculate streak of 2 for today and yesterday', () => {
        const tracker = new StreakTracker();
        const today = moment();
        const yesterday = moment().subtract(1, 'days');

        tracker.addSession({
            startTime: today.valueOf(),
            endTime: today.valueOf() + 1000,
            duration: 25,
            context: 'test',
            type: 'FOCUS'
        });
        tracker.addSession({
            startTime: yesterday.valueOf(),
            endTime: yesterday.valueOf() + 1000,
            duration: 25,
            context: 'test',
            type: 'FOCUS'
        });
        expect(tracker.calculateStreak()).toBe(2);
    });

    it('should break streak if a day is skipped', () => {
        const tracker = new StreakTracker();
        const today = moment();
        const twoDaysAgo = moment().subtract(2, 'days');

        tracker.addSession({
            startTime: today.valueOf(),
            endTime: today.valueOf() + 1000,
            duration: 25,
            context: 'test',
            type: 'FOCUS'
        });
        tracker.addSession({
            startTime: twoDaysAgo.valueOf(),
            endTime: twoDaysAgo.valueOf() + 1000,
            duration: 25,
            context: 'test',
            type: 'FOCUS'
        });
        expect(tracker.calculateStreak()).toBe(1); // Only today counts as current streak
    });
});
