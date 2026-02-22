# LRU Cache in TypeScript

A robust, type-safe Least Recently Used (LRU) cache implementation in TypeScript.

## Features

- **Generic Types**: Full support for any key and value types.
- **LRU Eviction**: Automatically removes the least recently used items when the cache reaches its limit.
- **TTL Support**: Optional Time-To-Live (TTL) for cache entries.
- **Eviction Callbacks**: Optional callback executed when items are evicted.
- **Metrics**: Built-in tracking for hits, misses, and evictions.
- **High Performance**: O(1) operations for `get`, `set`, and `delete` using `Map`.

## Installation

```bash
npm install 324-lru-cache-ts
```

## Usage

```typescript
import { LRUCache } from '324-lru-cache-ts';

// Create a cache with a max size of 100
const cache = new LRUCache<string, number>({
  maxSize: 100,
  ttl: 60000, // 1 minute TTL
  onEvict: (key, value) => {
    console.log(`Evicted: ${key} = ${value}`);
  }
});

// Set values
cache.set('user:1', 123);
cache.set('user:2', 456);

// Get values (updates recency)
const val = cache.get('user:1'); // 123

// Peek (does not update recency)
const val2 = cache.peek('user:2'); // 456

// Check existence
if (cache.has('user:1')) {
  // ...
}

// Get metrics
console.log(cache.getMetrics());
// { hits: 1, misses: 0, evictions: 0, size: 2, maxSize: 100 }
```

## API

### `constructor(options: LRUCacheOptions<K, V>)`

- `options.maxSize` (number, required): Maximum number of items. Must be > 0.
- `options.ttl` (number, optional): Time to live in milliseconds.
- `options.onEvict` (function, optional): Callback `(key, value) => void` invoked on eviction (size limit or expiration).

### `set(key: K, value: V): void`
Adds or updates a value. Updates recency. O(1).

### `get(key: K): V | undefined`
Retrieves a value. Updates recency. Returns `undefined` if not found or expired. O(1).

### `peek(key: K): V | undefined`
Retrieves a value without updating recency. O(1).

### `has(key: K): boolean`
Checks if a key exists and is valid. O(1).

### `delete(key: K): boolean`
Removes a specific item. O(1).

### `clear(): void`
Removes all items and resets metrics.

### `prune(): void`
Manually removes all expired items. O(n).

### `resize(newSize: number): void`
Updates the maximum size and evicts items if necessary.

### `getMetrics(): LRUCacheMetrics`
Returns `{ hits, misses, evictions, size, maxSize }`.

## License

MIT
