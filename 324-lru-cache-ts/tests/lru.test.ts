import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { LRUCache, InvalidConfigurationError } from '../src/index';

describe('LRUCache', () => {
  let cache: LRUCache<string, number>;

  beforeEach(() => {
    cache = new LRUCache({ maxSize: 3 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should store and retrieve values', () => {
    cache.set('a', 1);
    expect(cache.get('a')).toBe(1);
    expect(cache.get('b')).toBeUndefined();
  });

  it('should evict the least recently used item when full', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    // Access 'a' to make it most recent
    cache.get('a');

    // Add 'd', should evict 'b' (since 'a' was accessed)
    cache.set('d', 4);

    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(1);
    expect(cache.get('c')).toBe(3);
    expect(cache.get('d')).toBe(4);
    expect(cache.getMetrics().size).toBe(3);
  });

  it('should handle TTL expiration', () => {
    vi.useFakeTimers();
    const ttlCache = new LRUCache<string, number>({ maxSize: 3, ttl: 1000 });

    ttlCache.set('a', 1);
    expect(ttlCache.get('a')).toBe(1);

    // Advance time by 500ms (not expired)
    vi.advanceTimersByTime(500);
    expect(ttlCache.get('a')).toBe(1);

    // Advance time by another 501ms (expired)
    vi.advanceTimersByTime(501);
    expect(ttlCache.get('a')).toBeUndefined();
  });

  it('should trigger onEvict callback', () => {
    const onEvict = vi.fn();
    const evictionCache = new LRUCache<string, number>({ maxSize: 2, onEvict });

    evictionCache.set('a', 1);
    evictionCache.set('b', 2);
    evictionCache.set('c', 3); // Evicts 'a'

    expect(onEvict).toHaveBeenCalledWith('a', 1);
    expect(onEvict).toHaveBeenCalledTimes(1);
  });

  it('should track metrics', () => {
    cache.set('a', 1);
    cache.get('a'); // hit
    cache.get('b'); // miss

    cache.set('b', 2);
    cache.set('c', 3);
    cache.set('d', 4); // evict 'a' (oldest since 'b' and 'c' are newer)

    const metrics = cache.getMetrics();
    expect(metrics.hits).toBe(1);
    expect(metrics.misses).toBe(1);
    expect(metrics.evictions).toBe(1);
    expect(metrics.size).toBe(3);
  });

  it('should update access order on set (overwrite)', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    // Overwrite 'a', making it most recent
    cache.set('a', 10);

    // Add 'd', should evict 'b' (oldest now)
    cache.set('d', 4);

    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(10);
  });

  it('should peek without updating recency', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    // Peek 'a' (should stay oldest)
    expect(cache.peek('a')).toBe(1);

    // Add 'd', should evict 'a'
    cache.set('d', 4);

    expect(cache.get('a')).toBeUndefined();
  });

  it('should clear the cache', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();

    expect(cache.getMetrics().size).toBe(0);
    expect(cache.get('a')).toBeUndefined();
  });

  it('should prune expired items', () => {
    vi.useFakeTimers();
    const ttlCache = new LRUCache<string, number>({ maxSize: 5, ttl: 1000 });

    ttlCache.set('a', 1);
    ttlCache.set('b', 2);

    vi.advanceTimersByTime(1500);

    ttlCache.set('c', 3); // 'c' is fresh

    ttlCache.prune();

    expect(ttlCache.getMetrics().size).toBe(1);
    expect(ttlCache.has('a')).toBe(false);
    expect(ttlCache.has('b')).toBe(false);
    expect(ttlCache.has('c')).toBe(true);
  });

  it('should resize the cache', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    cache.resize(2); // Should evict 'a'

    expect(cache.getMetrics().size).toBe(2);
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
    expect(cache.get('c')).toBe(3);
  });

  it('should throw error for invalid maxSize', () => {
    expect(() => new LRUCache({ maxSize: 0 })).toThrow(InvalidConfigurationError);
    expect(() => new LRUCache({ maxSize: -1 })).toThrow(InvalidConfigurationError);
  });

  it('should handle undefined values if type allows', () => {
    const nullCache = new LRUCache<string, number | null>({ maxSize: 3 });
    nullCache.set('a', null);
    expect(nullCache.get('a')).toBeNull();
  });
});
