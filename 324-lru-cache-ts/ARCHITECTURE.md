# Architecture

## Overview

The `324-lru-cache-ts` library implements a Least Recently Used (LRU) cache using a single `Map<K, V>` data structure. This provides O(1) time complexity for `get`, `set`, and `delete` operations while maintaining insertion order, which is used to track recency.

## Data Structures

### `Map`
The core storage is a standard JavaScript `Map`. The `Map` object holds key-value pairs and remembers the original insertion order of the keys.
- **New items** are added to the end of the Map.
- **Updated items** (via `set`) are deleted and re-inserted at the end.
- **Accessed items** (via `get`) are deleted and re-inserted at the end.
- **Least recently used items** are naturally at the beginning of the Map iterator (`map.keys().next()`).

### `CacheEntry`
Values stored in the map are wrapped in a `CacheEntry` object:
```typescript
interface CacheEntry<V> {
  value: V;
  expiry: number | null; // Timestamp
}
```
This allows us to store the value alongside its expiration time without needing a separate data structure.

## Algorithm

### `set(key, value)`
1. If the key exists, remove it (to update position).
2. Insert the new key-value pair with the current timestamp + TTL (if applicable).
3. If the map size exceeds `maxSize`, get the first key from the map iterator (LRU item) and delete it.
4. If an item is evicted, increment the eviction counter and trigger the `onEvict` callback.

### `get(key)`
1. Retrieve the entry from the map.
2. If not found, return `undefined` (miss).
3. If found but expired (current time > expiry), delete the item, trigger eviction callback, increment miss counter, and return `undefined`.
4. If found and valid, delete the item and re-insert it immediately to move it to the end of the map (most recently used).
5. Return the value (hit).

### `delete(key)`
1. Check if the key exists.
2. If it exists, remove it from the map.
3. If the deletion was triggered by eviction logic (size limit or TTL), increment eviction counter and call `onEvict`.

## Time Complexity

| Operation | Complexity | Description |
|:---|:---|:---|
| `get` | O(1) | Map lookup + delete + set |
| `set` | O(1) | Map set + delete (if exists) + delete (if full) |
| `delete` | O(1) | Map delete |
| `peek` | O(1) | Map lookup |
| `has` | O(1) | Map lookup |
| `prune` | O(n) | Iterates through all entries to check expiration |
| `clear` | O(1) | Map clear |

## Memory Usage

The memory usage is proportional to the number of items in the cache (`O(n)`). Each entry stores the key, the value, and a number for the expiry timestamp. JavaScript Maps are generally memory-efficient but do have some overhead for the internal hash table structure.

## Design Decisions

- **Lazy Expiration**: Items are checked for expiration only when accessed (`get`, `peek`, `has`). This avoids the overhead of setting individual timers for each item or running a background cleanup interval, keeping the library lightweight and passive.
- **Manual Pruning**: A `prune()` method is provided for users who wish to proactively clean up expired items (e.g., via a `setInterval`).
- **Insertion Order as Recency**: Leveraging the native behavior of `Map` avoids the need for a separate doubly-linked list implementation, simplifying the code and reducing the number of object allocations.
