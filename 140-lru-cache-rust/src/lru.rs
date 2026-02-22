#![allow(clippy::collapsible_if)]
use std::collections::HashMap;
use std::hash::Hash;
use std::mem;
use std::sync::Mutex;
use std::time::{Duration, Instant};

use crate::metrics::CacheMetrics;

type Link = Option<usize>;

#[derive(Debug)]
struct Node<K, V> {
    key: K,
    value: V,
    prev: Link,
    next: Link,
    expires_at: Option<Instant>,
}

enum Entry<K, V> {
    Occupied(Node<K, V>),
    Free(Link), // Next free index
}

struct InnerCache<K, V> {
    map: HashMap<K, usize>,
    entries: Vec<Entry<K, V>>,
    head: Link,
    tail: Link,
    free_head: Link,
    capacity: usize,
    ttl: Option<Duration>,
    metrics: CacheMetrics,
    eviction_callback: Option<Box<dyn Fn(K, V) + Send + Sync>>,
}

impl<K, V> InnerCache<K, V>
where
    K: Hash + Eq + Clone + Send + Sync,
    V: Send + Sync,
{
    fn touch(&mut self, index: usize) {
        if self.head == Some(index) {
            return;
        }
        self.unlink(index);
        self.push_front(index);
    }

    fn unlink(&mut self, index: usize) {
        // Need to check if occupied first
        let (prev, next) = match &self.entries[index] {
            Entry::Occupied(node) => (node.prev, node.next),
            _ => return, // Should be unreachable for valid node
        };

        if let Some(prev_idx) = prev {
            if let Entry::Occupied(node) = &mut self.entries[prev_idx] {
                node.next = next;
            }
        } else {
            self.head = next;
        }

        if let Some(next_idx) = next {
            if let Entry::Occupied(node) = &mut self.entries[next_idx] {
                node.prev = prev;
            }
        } else {
            self.tail = prev;
        }
    }

    fn push_front(&mut self, index: usize) {
        let old_head = self.head;

        match &mut self.entries[index] {
            Entry::Occupied(node) => {
                node.next = old_head;
                node.prev = None;
            }
            _ => return,
        }

        if let Some(head_idx) = old_head {
            if let Entry::Occupied(node) = &mut self.entries[head_idx] {
                node.prev = Some(index);
            }
        }

        self.head = Some(index);
        if self.tail.is_none() {
            self.tail = Some(index);
        }
    }

    // Removes the node from the linked list and map, effectively removing it from the cache state.
    // Returns the Node object (ownership).
    fn remove_entry(&mut self, index: usize) -> Option<Node<K, V>> {
        self.unlink(index);

        // Temporarily replace with Free to get ownership
        // We use `self.free_head` as the next free slot
        let entry = mem::replace(&mut self.entries[index], Entry::Free(self.free_head));

        match entry {
            Entry::Occupied(node) => {
                self.map.remove(&node.key);
                self.free_head = Some(index);
                self.metrics.size = self.metrics.size.saturating_sub(1);
                Some(node)
            }
            Entry::Free(_) => {
                None
            }
        }
    }

    fn evict(&mut self) {
        if let Some(tail_idx) = self.tail {
            if let Some(node) = self.remove_entry(tail_idx) {
                self.metrics.evictions += 1;
                if let Some(callback) = &self.eviction_callback {
                    callback(node.key, node.value);
                }
            }
        }
    }
}

/// A thread-safe LRU cache with TTL support.
pub struct LruCache<K, V> {
    inner: Mutex<InnerCache<K, V>>,
}

impl<K, V> LruCache<K, V>
where
    K: Hash + Eq + Clone + Send + Sync + 'static,
    V: Clone + Send + Sync + 'static,
{
    /// Creates a new LRU cache with the given capacity.
    ///
    /// # Panics
    ///
    /// Panics if `capacity` is 0.
    pub fn new(capacity: usize) -> Self {
        Self::with_config(capacity, None, None)
    }

    /// Creates a new LRU cache with custom configuration.
    ///
    /// # Panics
    ///
    /// Panics if `capacity` is 0.
    ///
    /// # Deadlocks
    ///
    /// The `eviction_callback` is called while holding the cache lock.
    /// Do not call methods on this cache instance from within the callback,
    /// or a deadlock will occur.
    pub fn with_config(
        capacity: usize,
        ttl: Option<Duration>,
        eviction_callback: Option<Box<dyn Fn(K, V) + Send + Sync>>,
    ) -> Self {
        assert!(capacity > 0, "Capacity must be greater than 0");
        LruCache {
            inner: Mutex::new(InnerCache {
                map: HashMap::with_capacity(capacity),
                entries: Vec::with_capacity(capacity),
                head: None,
                tail: None,
                free_head: None,
                capacity,
                ttl,
                metrics: CacheMetrics {
                    capacity,
                    ..Default::default()
                },
                eviction_callback,
            }),
        }
    }

    pub fn insert(&self, key: K, value: V) -> Option<V> {
        let mut inner = self.inner.lock().unwrap();
        let expires_at = inner.ttl.map(|d| Instant::now() + d);

        if let Some(&index) = inner.map.get(&key) {
            inner.touch(index);
            if let Entry::Occupied(node) = &mut inner.entries[index] {
                node.expires_at = expires_at;
                return Some(mem::replace(&mut node.value, value));
            }
            return None;
        }

        if inner.metrics.size >= inner.capacity {
            inner.evict();
        }

        // Allocate new slot
        let index = if let Some(free_idx) = inner.free_head {
            let next_free = match inner.entries[free_idx] {
                Entry::Free(next) => next,
                _ => None,
            };
            inner.free_head = next_free;
            inner.entries[free_idx] = Entry::Occupied(Node {
                key: key.clone(),
                value,
                prev: None,
                next: None,
                expires_at,
            });
            free_idx
        } else {
            let idx = inner.entries.len();
            inner.entries.push(Entry::Occupied(Node {
                key: key.clone(),
                value,
                prev: None,
                next: None,
                expires_at,
            }));
            idx
        };

        inner.map.insert(key, index);
        inner.push_front(index);
        inner.metrics.size += 1;

        None
    }

    pub fn get(&self, key: &K) -> Option<V> {
        let mut inner = self.inner.lock().unwrap();

        if let Some(&index) = inner.map.get(key) {
            // Check TTL
            let expired = if let Entry::Occupied(node) = &inner.entries[index] {
                if let Some(expiry) = node.expires_at {
                    Instant::now() > expiry
                } else {
                    false
                }
            } else {
                false
            };

            if expired {
                if let Some(node) = inner.remove_entry(index) {
                    inner.metrics.misses += 1;
                    inner.metrics.evictions += 1;
                    if let Some(callback) = &inner.eviction_callback {
                        callback(node.key, node.value);
                    }
                }
                return None;
            }

            inner.touch(index);
            inner.metrics.hits += 1;

            if let Entry::Occupied(node) = &inner.entries[index] {
                return Some(node.value.clone());
            }
        }

        inner.metrics.misses += 1;
        None
    }

    pub fn remove(&self, key: &K) -> Option<V> {
        let mut inner = self.inner.lock().unwrap();
        if let Some(&index) = inner.map.get(key) {
            if let Some(node) = inner.remove_entry(index) {
                return Some(node.value);
            }
        }
        None
    }

    pub fn clear(&self) {
        let mut inner = self.inner.lock().unwrap();
        inner.map.clear();
        inner.entries.clear();
        inner.head = None;
        inner.tail = None;
        inner.free_head = None;
        inner.metrics.size = 0;
    }

    pub fn metrics(&self) -> CacheMetrics {
        let inner = self.inner.lock().unwrap();
        inner.metrics
    }

    pub fn len(&self) -> usize {
        let inner = self.inner.lock().unwrap();
        inner.metrics.size
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }
}
