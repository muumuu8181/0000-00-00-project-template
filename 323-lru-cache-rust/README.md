# lru-cache-rust

A thread-safe, generic LRU (Least Recently Used) cache implementation in Rust with support for TTL (Time To Live), eviction callbacks, and metrics.

## Features

- **Thread-Safe**: Uses `Arc<Mutex<...>>` for safe concurrent access.
- **LRU Eviction**: Automatically removes the least recently used items when capacity is exceeded.
- **TTL Support**: Optional expiration time for each entry.
- **Eviction Callbacks**: Execute a custom function when an item is evicted.
- **Metrics**: Track hits, misses, insertions, and evictions.
- **Generic**: Works with any key type `K: Clone + Hash + Eq + Send` and value type `V: Send`.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
lru_cache_rust = { path = "." } # If local
# Or via git
# lru_cache_rust = { git = "..." }
```

## Usage

### Basic Usage

```rust
use lru_cache_rust::LruCache;

fn main() {
    let cache = LruCache::new(2); // Capacity of 2

    cache.insert(1, "one", None);
    cache.insert(2, "two", None);

    assert_eq!(cache.get(&1), Some("one"));

    // Insert a third item, evicting the least recently used (2, because 1 was just accessed)
    cache.insert(3, "three", None);

    assert_eq!(cache.get(&2), None); // Evicted
}
```

### With TTL (Time To Live)

```rust
use lru_cache_rust::LruCache;
use std::time::Duration;
use std::thread;

fn main() {
    let cache = LruCache::new(10);

    // Expires in 100ms
    cache.insert(1, "temp", Some(Duration::from_millis(100)));

    thread::sleep(Duration::from_millis(200));

    assert_eq!(cache.get(&1), None); // Expired
}
```

### Eviction Callbacks

```rust
use lru_cache_rust::LruCache;

fn main() {
    let cache = LruCache::new(2);

    cache.set_eviction_callback(|k, v| {
        println!("Evicted: key={}, value={}", k, v);
    });

    cache.insert(1, 10, None);
    cache.insert(2, 20, None);
    cache.insert(3, 30, None); // Triggers callback for key 1
}
```

## API

### `LruCache<K, V>`

- `new(capacity: usize) -> Self`: Creates a new cache.
- `insert(key: K, value: V, ttl: Option<Duration>)`: Inserts a key-value pair.
- `get(key: &K) -> Option<V>`: Retrieves a value (cloned).
- `get_with(key: &K, f: F) -> Option<R>`: Retrieves a value and applies a function (useful for non-Clone values).
- `remove(key: &K) -> Option<V>`: Removes a key.
- `len() -> usize`: Returns the number of items.
- `capacity() -> usize`: Returns the capacity.
- `clear()`: Clears the cache.
- `metrics() -> Metrics`: Returns performance metrics.
- `set_eviction_callback(callback: F)`: Sets the eviction callback.

## License

MIT
