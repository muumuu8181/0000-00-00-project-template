import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { KVStore } from '../src/store';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

describe('KVStore', () => {
  let store: KVStore<string>;
  const tempFile = path.join(os.tmpdir(), `test-store-${Date.now()}.json`);

  beforeEach(() => {
    store = new KVStore<string>(3); // Small capacity for LRU tests
  });

  afterEach(async () => {
    try {
      await fs.unlink(tempFile);
    } catch (e) {
      /* ignore */
    }
    vi.useRealTimers();
  });

  it('should set and get values', () => {
    store.set('key1', 'value1');
    expect(store.get('key1')).toBe('value1');
    expect(store.get('key2')).toBeNull();
  });

  it('should evict least recently used item', () => {
    store.set('a', '1');
    store.set('b', '2');
    store.set('c', '3');
    // Store: [c, b, a] (most recent -> least recent)

    expect(store.get('a')).toBe('1');
    // Access 'a', moves to head. Store: [a, c, b]

    store.set('d', '4');
    // Capacity 3. Evict tail (b). Store: [d, a, c]

    expect(store.get('b')).toBeNull();
    expect(store.get('a')).toBe('1');
    expect(store.get('c')).toBe('3');
    expect(store.get('d')).toBe('4');
  });

  it('should expire items based on TTL', () => {
    vi.useFakeTimers();
    store.set('key1', 'value1', 1); // 1 second TTL

    expect(store.get('key1')).toBe('value1');

    vi.advanceTimersByTime(1100);

    expect(store.get('key1')).toBeNull();
  });

  it('should persist and load data', async () => {
    store.set('key1', 'value1');
    store.set('key2', 'value2');

    await store.save(tempFile);

    const newStore = new KVStore<string>(3);
    await newStore.load(tempFile);

    expect(newStore.get('key1')).toBe('value1');
    expect(newStore.get('key2')).toBe('value2');
  });

  it('should handle load with capacity overflow', async () => {
    store.set('a', '1');
    store.set('b', '2');
    store.set('c', '3');
    await store.save(tempFile);

    // Load into smaller store
    const smallStore = new KVStore<string>(2);
    await smallStore.load(tempFile);

    // Order in file: a, b, c (oldest to newest)
    // Loaded: a -> [a]
    // Loaded: b -> [b, a]
    // Loaded: c -> [c, b, a] -> Evict tail (a) -> [c, b]

    expect(smallStore.get('c')).toBe('3');
    expect(smallStore.get('b')).toBe('2');
    expect(smallStore.get('a')).toBeNull();
  });
});
