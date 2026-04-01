# LRU Cache Rust

A thread-safe, generic LRU (Least Recently Used) cache implementation in Rust with support for TTL (Time-To-Live), eviction callbacks, and metrics tracking.

## Overview

`lru_cache_rust` provides a robust caching solution for Rust applications. It is designed to be thread-safe using `std::sync::Mutex` and efficient for concurrent access.

Key features:
- **Thread-Safe**: Safe for concurrent use across multiple threads.
- **LRU Eviction**: Automatically removes the least recently used items when capacity is reached.
- **TTL Support**: Optional expiration time for cache entries.
- **Eviction Callbacks**: Execute custom logic when an item is evicted.
- **Metrics**: Track cache hits, misses, evictions, and size.
- **Generic**: Works with any key type that implements `Hash + Eq + Clone + Send + Sync` and any value type that implements `Send + Sync`.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
lru_cache_rust = { path = "140-lru-cache-rust" } # Adjust path as needed
```

## Usage

### Best Practices

- **Zero-Copy / Efficiency**: The `get` method returns a clone of the value (`V: Clone`). For large values or to avoid deep cloning, consider storing `std::sync::Arc<V>` or a similar shared pointer.
- **Deadlocks**: The eviction callback is invoked while holding the cache's internal lock. **Do not** call any methods on the same cache instance from within the callback, as this will cause a deadlock.

### Basic Usage

```rust
use lru_cache_rust::LruCache;

fn main() {
    let cache = LruCache::new(2); // Capacity of 2 (Panics if 0)

    cache.insert("key1", 100);
    cache.insert("key2", 200);

    assert_eq!(cache.get(&"key1"), Some(100));
    assert_eq!(cache.get(&"key2"), Some(200));

    cache.insert("key3", 300); // Evicts "key2" (LRU)

    assert_eq!(cache.get(&"key2"), None);
}
```

### With TTL

```rust
use lru_cache_rust::LruCache;
use std::time::Duration;
use std::thread;

fn main() {
    let cache = LruCache::with_config(10, Some(Duration::from_millis(100)), None);

    cache.insert("key", "value");

    thread::sleep(Duration::from_millis(150));

    assert_eq!(cache.get(&"key"), None); // Expired
}
```

### With Eviction Callback

```rust
use lru_cache_rust::LruCache;

fn main() {
    let callback = Box::new(|k: String, v: i32| {
        println!("Evicted: {} -> {}", k, v);
    });

    let cache = LruCache::with_config(2, None, Some(callback));

    cache.insert("A".to_string(), 1);
    cache.insert("B".to_string(), 2);
    cache.insert("C".to_string(), 3); // Triggers callback for A (LRU)
}
```

## Configuration

The `LruCache::with_config` method allows customization:

- **capacity** (`usize`): Maximum number of items in the cache. Must be > 0.
- **ttl** (`Option<Duration>`): Time-To-Live for items. If `None`, items do not expire based on time.
- **eviction_callback** (`Option<Box<dyn Fn(K, V) + Send + Sync>>`): A closure called when an item is evicted due to capacity or TTL expiration.

## Architecture

The cache uses a `std::sync::Mutex` to protect the internal state.
Internally, it uses:
- A `HashMap<K, usize>` for O(1) key lookups.
- A `Vec<Entry<K, V>>` acting as an arena allocator to store nodes.
- Indices (`usize`) to simulate a doubly linked list for O(1) LRU updates.

This design avoids `unsafe` pointer manipulation while maintaining high performance and memory safety.

For more details, see [ARCHITECTURE.md](ARCHITECTURE.md).

## License

MIT License. See [LICENSE](LICENSE) for details.
