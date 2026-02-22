pub mod store;

use std::hash::Hash;
use std::sync::{Arc, Mutex};
use std::time::Duration;
use store::{InsertResult, LruStore};

/// Metrics for the LRU Cache.
#[derive(Debug, Default, Clone, Copy)]
pub struct Metrics {
    pub hits: u64,
    pub misses: u64,
    pub insertions: u64,
    pub evictions: u64,
}

/// Type alias for eviction callbacks.
pub type EvictionCallback<K, V> = Box<dyn Fn(&K, &V) + Send + Sync>;

struct State<K, V> {
    store: LruStore<K, V>,
    metrics: Metrics,
    eviction_callback: Option<EvictionCallback<K, V>>,
}

/// A thread-safe LRU Cache with TTL and metrics.
///
/// This struct allows shared access to the cache across threads (interior mutability).
/// Cloning this struct is cheap (it clones an `Arc`).
pub struct LruCache<K, V> {
    state: Arc<Mutex<State<K, V>>>,
}

impl<K, V> Clone for LruCache<K, V> {
    fn clone(&self) -> Self {
        Self {
            state: self.state.clone(),
        }
    }
}

impl<K: Clone + Hash + Eq + Send + 'static, V: Send + 'static> LruCache<K, V> {
    /// Creates a new LRU Cache with the given capacity.
    pub fn new(capacity: usize) -> Self {
        Self {
            state: Arc::new(Mutex::new(State {
                store: LruStore::new(capacity),
                metrics: Metrics::default(),
                eviction_callback: None,
            })),
        }
    }

    /// Sets an eviction callback.
    /// The callback is executed synchronously while holding the lock when an item is evicted.
    pub fn set_eviction_callback<F>(&self, callback: F)
    where
        F: Fn(&K, &V) + Send + Sync + 'static,
    {
        let mut state = self.state.lock().unwrap();
        state.eviction_callback = Some(Box::new(callback));
    }

    /// Inserts a key-value pair into the cache with an optional TTL.
    /// If the key exists, it updates the value and TTL.
    pub fn insert(&self, key: K, value: V, ttl: Option<Duration>) {
        let mut state = self.state.lock().unwrap();
        state.metrics.insertions += 1;

        let result = state.store.insert(key, value, ttl);

        if let InsertResult::Evicted(k, v) = result {
            state.metrics.evictions += 1;
            if let Some(cb) = &state.eviction_callback {
                cb(&k, &v);
            }
        }
    }

    /// Retrieves a value from the cache.
    /// Returns a clone of the value if `V` implements `Clone`, otherwise use `get_with`.
    /// Note: This method requires `V: Clone`.
    pub fn get(&self, key: &K) -> Option<V>
    where
        V: Clone,
    {
        let mut state = self.state.lock().unwrap();
        let val = state.store.get(key).cloned();

        if val.is_some() {
            state.metrics.hits += 1;
        } else {
            state.metrics.misses += 1;
        }
        val
    }

    /// Retrieves a value and applies a function to it.
    /// This is useful if V is not Clone.
    pub fn get_with<F, R>(&self, key: &K, f: F) -> Option<R>
    where
        F: FnOnce(&V) -> R,
    {
        let mut state = self.state.lock().unwrap();
        let result = state.store.get(key).map(f);

        if result.is_some() {
            state.metrics.hits += 1;
        } else {
            state.metrics.misses += 1;
        }
        result
    }

    /// Removes a key from the cache.
    pub fn remove(&self, key: &K) -> Option<V> {
        let mut state = self.state.lock().unwrap();
        state.store.remove(key)
    }

    /// Clears the cache.
    pub fn clear(&self) {
        let mut state = self.state.lock().unwrap();
        state.store.clear();
        state.metrics = Metrics::default();
    }

    /// Returns the current number of items.
    pub fn len(&self) -> usize {
        let state = self.state.lock().unwrap();
        state.store.len()
    }

    /// Returns the capacity of the cache.
    pub fn capacity(&self) -> usize {
        let state = self.state.lock().unwrap();
        state.store.capacity()
    }

    /// Returns true if empty.
    pub fn is_empty(&self) -> bool {
        let state = self.state.lock().unwrap();
        state.store.is_empty()
    }

    /// Returns a copy of the current metrics.
    pub fn metrics(&self) -> Metrics {
        let state = self.state.lock().unwrap();
        state.metrics
    }
}
