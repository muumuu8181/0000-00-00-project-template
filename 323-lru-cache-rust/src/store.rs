use std::collections::HashMap;
use std::hash::Hash;
use std::time::{Duration, Instant};

/// Internal entry for the LRU cache.
struct Entry<K, V> {
    val: V,
    prev: Option<K>,
    next: Option<K>,
    expires_at: Option<Instant>,
}

/// Result of an insertion operation.
pub enum InsertResult<K, V> {
    /// The key was new and inserted without eviction.
    Inserted,
    /// The key already existed, and the value was replaced. Returns the old value.
    Replaced(V),
    /// The key was new, but the cache was full, so an item was evicted. Returns the evicted key and value.
    Evicted(K, V),
}

/// A non-thread-safe LRU cache implementation.
///
/// It uses a `HashMap` for O(1) lookups and links keys for O(1) LRU updates.
/// The `K` type must implement `Clone`, `Eq`, and `Hash` because keys are stored
/// as links in the entries.
pub struct LruStore<K, V> {
    map: HashMap<K, Entry<K, V>>,
    head: Option<K>,
    tail: Option<K>,
    capacity: usize,
}

impl<K: Clone + Eq + Hash, V> LruStore<K, V> {
    /// Creates a new `LruStore` with the given capacity.
    pub fn new(capacity: usize) -> Self {
        assert!(capacity > 0, "Capacity must be greater than 0");
        Self {
            map: HashMap::with_capacity(capacity),
            head: None,
            tail: None,
            capacity,
        }
    }

    /// Gets a reference to the value associated with the key, updating its LRU position.
    /// Returns `None` if the key is not found or has expired.
    pub fn get(&mut self, key: &K) -> Option<&V> {
        if self.map.contains_key(key) {
            // Check expiry first
            if let Some(entry) = self.map.get(key) {
                if let Some(expires_at) = entry.expires_at {
                    if Instant::now() > expires_at {
                        self.remove(key);
                        return None;
                    }
                }
            }

            self.move_to_head(key);
            // Re-borrow to return reference
            self.map.get(key).map(|entry| &entry.val)
        } else {
            None
        }
    }

    /// Gets a mutable reference to the value associated with the key, updating its LRU position.
    pub fn get_mut(&mut self, key: &K) -> Option<&mut V> {
        if self.map.contains_key(key) {
            // Check expiry first
            if let Some(entry) = self.map.get(key) {
                if let Some(expires_at) = entry.expires_at {
                    if Instant::now() > expires_at {
                        self.remove(key);
                        return None;
                    }
                }
            }

            self.move_to_head(key);
            self.map.get_mut(key).map(|entry| &mut entry.val)
        } else {
            None
        }
    }

    /// Inserts a key-value pair into the cache.
    /// If the key already exists, updates the value and moves to head.
    /// If the cache is full, evicts the least recently used item.
    /// Returns `InsertResult` indicating what happened.
    pub fn insert(&mut self, key: K, value: V, ttl: Option<Duration>) -> InsertResult<K, V> {
        let expires_at = ttl.map(|d| Instant::now() + d);

        if self.map.contains_key(&key) {
            self.move_to_head(&key);
            let entry = self.map.get_mut(&key).unwrap();
            let old_val = std::mem::replace(&mut entry.val, value);
            entry.expires_at = expires_at;
            // Replaced item is returned as "Replaced"
            return InsertResult::Replaced(old_val);
        }

        // New item
        let mut evicted = None;
        if self.map.len() >= self.capacity {
            evicted = self.pop_tail();
        }

        let new_entry = Entry {
            val: value,
            prev: None,
            next: self.head.clone(),
            expires_at,
        };

        self.map.insert(key.clone(), new_entry);

        if let Some(old_head) = &self.head {
            if let Some(entry) = self.map.get_mut(old_head) {
                entry.prev = Some(key.clone());
            }
        }

        self.head = Some(key.clone());
        if self.tail.is_none() {
            self.tail = Some(key);
        }

        if let Some((k, v)) = evicted {
            InsertResult::Evicted(k, v)
        } else {
            InsertResult::Inserted
        }
    }

    /// Removes a key from the cache, returning the value if it existed.
    pub fn remove(&mut self, key: &K) -> Option<V> {
        if let Some(entry) = self.map.remove(key) {
            self.unlink(&entry, key);
            Some(entry.val)
        } else {
            None
        }
    }

    /// Clears the cache.
    pub fn clear(&mut self) {
        self.map.clear();
        self.head = None;
        self.tail = None;
    }

    /// Returns the number of items in the cache.
    pub fn len(&self) -> usize {
        self.map.len()
    }

    /// Returns true if the cache is empty.
    pub fn is_empty(&self) -> bool {
        self.map.is_empty()
    }

    /// Returns the capacity of the cache.
    pub fn capacity(&self) -> usize {
        self.capacity
    }

    // --- Internal Helpers ---

    fn move_to_head(&mut self, key: &K) {
        if self.head.as_ref() == Some(key) {
            return;
        }

        // We need to unlink the node from its current position and link it at head
        // However, since we need to modify multiple entries in the map, we have to be careful with borrows.
        // We will copy the necessary keys first.

        // 1. Get prev and next of current key
        let (prev, next) = {
            let entry = self.map.get(key).unwrap();
            (entry.prev.clone(), entry.next.clone())
        };

        // 2. Unlink from current position
        if let Some(p) = &prev {
            if let Some(entry) = self.map.get_mut(p) {
                entry.next = next.clone();
            }
        }
        if let Some(n) = &next {
            if let Some(entry) = self.map.get_mut(n) {
                entry.prev = prev.clone();
            }
        }

        if self.tail.as_ref() == Some(key) {
            self.tail = prev;
        }

        // 3. Link at head
        let old_head = self.head.clone();
        if let Some(h) = &old_head {
            if let Some(entry) = self.map.get_mut(h) {
                entry.prev = Some(key.clone());
            }
        }

        if let Some(entry) = self.map.get_mut(key) {
            entry.prev = None;
            entry.next = old_head;
        }

        self.head = Some(key.clone());
    }

    fn pop_tail(&mut self) -> Option<(K, V)> {
        if let Some(tail_key) = self.tail.clone() {
            self.remove(&tail_key).map(|v| (tail_key, v))
        } else {
            None
        }
    }

    fn unlink(&mut self, entry: &Entry<K, V>, key: &K) {
        let prev = entry.prev.clone();
        let next = entry.next.clone();

        if let Some(p) = &prev {
            if let Some(e) = self.map.get_mut(p) {
                e.next = next.clone();
            }
        } else {
            // It was head
            if self.head.as_ref() == Some(key) {
                self.head = next.clone();
            }
        }

        if let Some(n) = &next {
            if let Some(e) = self.map.get_mut(n) {
                e.prev = prev.clone();
            }
        } else {
            // It was tail
            if self.tail.as_ref() == Some(key) {
                self.tail = prev.clone();
            }
        }
    }
}
