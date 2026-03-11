# Architecture

This document describes the internal design and data structures used in `lru-cache-rust`.

## High-Level Design

The `LruCache` is a thread-safe wrapper around an internal `LruStore` struct. It uses `Arc<Mutex<State>>` to provide interior mutability and shared ownership across threads.

- **`LruCache<K, V>`**: The public interface. It handles locking, metrics updates, and invoking eviction callbacks.
- **`State<K, V>`**: The internal state guarded by the `Mutex`. It holds the `LruStore`, metrics counters, and the optional eviction callback.
- **`LruStore<K, V>`**: The core logic implementing the LRU algorithm using `HashMap` and a doubly linked list.

## Data Structures

### `LruStore`

The `LruStore` maintains two data structures:

1.  **`HashMap<K, Entry<K, V>>`**: Provides O(1) access to cache entries by key.
2.  **Doubly Linked List**: Maintains the LRU order. Instead of raw pointers, we use keys (`K`) as links. This avoids `unsafe` code related to pointer manipulation while maintaining O(1) updates (since `HashMap` lookup is O(1)).

### `Entry<K, V>`

Each entry in the `HashMap` contains:

-   `val`: The value `V`.
-   `prev`: Key of the previous node in the LRU list (towards MRU).
-   `next`: Key of the next node in the LRU list (towards LRU).
-   `expires_at`: Optional timestamp for TTL expiration.

### LRU Logic

-   **Access (`get`)**: When an item is accessed, it is moved to the **head** (Most Recently Used position) of the list.
-   **Insertion (`insert`)**:
    -   If the key exists: Update value and move to **head**.
    -   If the key is new: Insert at **head**. If capacity is exceeded, remove the item at **tail** (Least Recently Used).

### TTL (Time To Live)

-   Each entry stores an optional `expires_at` timestamp (`Instant`).
-   Expiration is checked lazily during `get` and `insert` (if updating existing key).
-   If an item is expired on access, it is removed immediately and treated as a miss.

## Concurrency

-   The entire state is protected by a single `Mutex`.
-   This ensures consistency but limits concurrency (only one thread can modify/read the cache structure at a time).
-   Metrics are updated atomically within the lock.
-   Eviction callbacks are executed synchronously while holding the lock. This ensures strict ordering but means slow callbacks can block the cache.

## Complexity

-   **Get**: O(1) average.
-   **Insert**: O(1) average.
-   **Remove**: O(1) average.
-   **Space**: O(N) where N is the number of items.

## Implementation Details

-   **Key Linking**: Using keys as pointers (`prev: Option<K>`, `next: Option<K>`) requires `K: Clone`. This simplifies memory safety in Rust but adds overhead if keys are large or expensive to clone. For typical keys (integers, strings, UUIDs), this is negligible.
-   **Metrics**: Simple `u64` counters for hits, misses, insertions, and evictions.
