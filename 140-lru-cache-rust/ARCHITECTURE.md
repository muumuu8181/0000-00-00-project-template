# Architecture

## Overview
The `lru_cache_rust` library provides a thread-safe, generic LRU cache with TTL support and eviction callbacks. It is designed to be efficient and safe, avoiding `unsafe` blocks where possible by using index-based pointers.

## Components

### `LruCache<K, V>`
The main public struct. It wraps the internal state in a `std::sync::Mutex` to ensure thread safety.
- **Thread Safety**: All public methods lock the mutex.
- **Generics**: Supports any `K: Hash + Eq + Clone` and `V`. `Clone` on `K` is required for internal map management.

### `InnerCache<K, V>`
The internal state, protected by the mutex. It contains:
- `map`: A `HashMap<K, usize>` mapping keys to indices in the `entries` vector.
- `entries`: A `Vec<Entry<K, V>>` acting as an arena allocator.
- `head`, `tail`: Indices to the MRU (Most Recently Used) and LRU (Least Recently Used) items.
- `free_head`: Index to the first free slot in `entries` (for memory reuse).
- `capacity`: Maximum number of items.
- `ttl`: Time-To-Live duration.
- `metrics`: Hit, miss, and eviction counters.

### `Entry<K, V>`
A struct representing a cache item.
- `key`: The key (stored for reverse lookup during eviction).
- `value`: The stored value.
- `prev`, `next`: Indices for the doubly linked list.
- `expiration`: Timestamp for TTL.

## Data Structures
We use a **Generational Index / Arena** pattern to simulate a doubly linked list safely in Rust.
- Instead of pointers (`*mut Node`), we use `usize` indices into a `Vec`.
- This avoids `unsafe` code and reference cycles.
- A "free list" is maintained to reuse slots in the vector after removal, preventing unbounded growth of the vector.

## Logic Flow

### Insert
1. Acquire Mutex.
2. Check if key exists:
   - If yes, update value, refresh TTL, and move to head (MRU).
   - If no:
     - Check capacity. If full, evict tail (LRU).
     - Allocate new slot (from free list or push to vector).
     - Insert into HashMap.
     - Add to head.
3. If eviction happened, trigger callback.

### Get
1. Acquire Mutex.
2. Look up key in HashMap.
3. If found:
   - Check TTL. If expired, remove and return `None`.
   - If valid, move to head (MRU).
   - Return value (clone).
4. Update metrics (hit/miss).

### Eviction
- Removes the item at the `tail` index.
- Updates links.
- Removes from HashMap.
- Adds index to free list.
- Increments eviction counter.

## Concurrency
- Uses `std::sync::Mutex` for coarse-grained locking.
- Simple and effective for typical cache workloads.
- Deadlock-free as there is only one lock.
