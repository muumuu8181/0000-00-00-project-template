use lru_cache_rust::LruCache;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

#[test]
fn test_basic_operations() {
    let cache: LruCache<i32, String> = LruCache::new(2);

    cache.insert(1, "one".to_string(), None);
    assert_eq!(cache.get(&1), Some("one".to_string()));
    assert_eq!(cache.len(), 1);

    cache.insert(2, "two".to_string(), None);
    assert_eq!(cache.get(&2), Some("two".to_string()));
    assert_eq!(cache.len(), 2);

    // Eviction
    cache.insert(3, "three".to_string(), None);
    assert_eq!(cache.len(), 2);
    assert_eq!(cache.get(&1), None); // 1 evicted (LRU)
    assert_eq!(cache.get(&2), Some("two".to_string()));
    assert_eq!(cache.get(&3), Some("three".to_string()));
}

#[test]
fn test_lru_behavior() {
    let cache: LruCache<i32, i32> = LruCache::new(2);

    cache.insert(1, 10, None);
    cache.insert(2, 20, None);

    // Access 1, making 2 LRU
    cache.get(&1);

    cache.insert(3, 30, None);

    assert_eq!(cache.get(&2), None); // 2 evicted
    assert_eq!(cache.get(&1), Some(10));
    assert_eq!(cache.get(&3), Some(30));
}

#[test]
fn test_ttl_expiry() {
    let cache: LruCache<i32, i32> = LruCache::new(2);

    cache.insert(1, 10, Some(Duration::from_millis(50)));
    assert_eq!(cache.get(&1), Some(10));

    thread::sleep(Duration::from_millis(100));
    assert_eq!(cache.get(&1), None);
}

#[test]
fn test_eviction_callback() {
    let evicted_items = Arc::new(Mutex::new(Vec::new()));
    let cache: LruCache<i32, i32> = LruCache::new(2);

    let evicted_clone = evicted_items.clone();
    cache.set_eviction_callback(move |k, v| {
        let mut items = evicted_clone.lock().unwrap();
        items.push((*k, *v));
    });

    cache.insert(1, 10, None);
    cache.insert(2, 20, None);
    cache.insert(3, 30, None); // Evicts 1

    let items = evicted_items.lock().unwrap();
    assert_eq!(items.len(), 1);
    assert_eq!(items[0], (1, 10));
}

#[test]
fn test_metrics() {
    let cache: LruCache<i32, i32> = LruCache::new(2);

    cache.insert(1, 10, None); // Insert 1
    cache.get(&1); // Hit 1
    cache.get(&2); // Miss 1
    cache.insert(2, 20, None); // Insert 2
    cache.insert(3, 30, None); // Insert 3, Evict 1

    let metrics = cache.metrics();
    assert_eq!(metrics.insertions, 3);
    assert_eq!(metrics.hits, 1);
    assert_eq!(metrics.misses, 1);
    assert_eq!(metrics.evictions, 1);
}

#[test]
fn test_concurrency() {
    let cache: LruCache<i32, i32> = LruCache::new(100);
    let mut handles = vec![];

    for i in 0..10 {
        let c = cache.clone();
        handles.push(thread::spawn(move || {
            for j in 0..100 {
                c.insert(j, i * 100 + j, None);
            }
        }));
    }

    for h in handles {
        h.join().unwrap();
    }

    assert_eq!(cache.len(), 100);
}

#[test]
fn test_metrics_replacement_is_not_eviction() {
    let cache: LruCache<i32, i32> = LruCache::new(2);

    cache.insert(1, 10, None);
    cache.insert(2, 20, None);
    // Replace 1
    cache.insert(1, 11, None);

    let metrics = cache.metrics();
    assert_eq!(metrics.insertions, 3);
    assert_eq!(metrics.evictions, 0);
    assert_eq!(cache.get(&1), Some(11));
    assert_eq!(cache.len(), 2);
}

#[test]
fn test_cache_clone_with_non_clone_value() {
    struct NotClone; // Not Clone
    let cache: LruCache<i32, NotClone> = LruCache::new(2);
    let _clone = cache.clone(); // Should compile

    // insert requires V to be Send. NotClone is Send.
    cache.insert(1, NotClone, None);
    // get requires V: Clone. So we can't call get.
    // get_with works.
    cache.get_with(&1, |_| ());
}
