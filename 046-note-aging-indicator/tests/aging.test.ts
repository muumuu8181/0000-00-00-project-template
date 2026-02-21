import { describe, it, expect, vi } from 'vitest';
import { getAgingClass, DEFAULT_CONFIG } from '../src/AgingIndicator';

describe('getAgingClass', () => {
    it('should return null for recent files', () => {
        const now = Date.now();
        const mtime = now - (1000 * 60 * 60 * 24 * 10); // 10 days ago
        expect(getAgingClass(mtime, DEFAULT_CONFIG)).toBeNull();
    });

    it('should return aging-30 for files > 30 days', () => {
        const now = Date.now();
        const mtime = now - (1000 * 60 * 60 * 24 * 31); // 31 days ago
        expect(getAgingClass(mtime, DEFAULT_CONFIG)).toBe('aging-30');
    });

    it('should return aging-90 for files > 90 days', () => {
        const now = Date.now();
        const mtime = now - (1000 * 60 * 60 * 24 * 91); // 91 days ago
        expect(getAgingClass(mtime, DEFAULT_CONFIG)).toBe('aging-90');
    });

    it('should return aging-180 for files > 180 days', () => {
        const now = Date.now();
        const mtime = now - (1000 * 60 * 60 * 24 * 181); // 181 days ago
        expect(getAgingClass(mtime, DEFAULT_CONFIG)).toBe('aging-180');
    });

    it('should respect custom config', () => {
        const config = {
            threshold30: 5,
            threshold90: 10,
            threshold180: 20
        };
        const now = Date.now();
        const mtime = now - (1000 * 60 * 60 * 24 * 6); // 6 days ago
        expect(getAgingClass(mtime, config)).toBe('aging-30');
    });
});
