use lru_cache_rust::LruCache;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;
use std::time::Duration;

#[test]
fn test_lru_behavior() {
    let cache = LruCache::new(2);

    cache.insert("A", 1); // MRU: A
    cache.insert("B", 2); // MRU: B, A

    // Access A, making it MRU
    cache.get(&"A"); // MRU: A, B

    // Insert C, should evict B (LRU)
    cache.insert("C", 3); // MRU: C, A

    assert_eq!(cache.get(&"B"), None);
    assert_eq!(cache.get(&"A"), Some(1));
    assert_eq!(cache.get(&"C"), Some(3));
}

#[test]
fn test_ttl_expiry() {
    let cache = LruCache::with_config(10, Some(Duration::from_millis(50)), None);

    cache.insert("A", 1);
    assert_eq!(cache.get(&"A"), Some(1));

    thread::sleep(Duration::from_millis(60));
    assert_eq!(cache.get(&"A"), None);

    // Check if eviction count increased due to expiry
    let m = cache.metrics();
    assert!(m.misses > 0);
    // Depending on implementation, expiry might count as eviction
}

#[test]
fn test_eviction_callback() {
    let evicted_count = Arc::new(AtomicUsize::new(0));
    let ec = evicted_count.clone();

    let callback = Box::new(move |k: String, v: i32| {
        ec.fetch_add(1, Ordering::SeqCst);
        println!("Evicted: {}={}", k, v);
    });

    let cache = LruCache::with_config(2, None, Some(callback));

    cache.insert("A".to_string(), 1);
    cache.insert("B".to_string(), 2);

    // MRU: B, A
    // Insert C -> Evict A (LRU)
    cache.insert("C".to_string(), 3);

    assert_eq!(evicted_count.load(Ordering::SeqCst), 1);
    assert_eq!(cache.get(&"A".to_string()), None);
}

#[test]
fn test_concurrency() {
    let cache = Arc::new(LruCache::new(100));
    let mut handles = vec![];

    for _i in 0..10 {
        let c = cache.clone();
        handles.push(thread::spawn(move || {
            for j in 0..100 {
                c.insert(j, j);
            }
        }));
    }

    for h in handles {
        h.join().unwrap();
    }

    assert!(cache.len() <= 100);
}

#[test]
fn test_metrics() {
    let cache = LruCache::new(2);
    cache.insert(1, 1);
    cache.get(&1); // Hit
    cache.get(&2); // Miss
    cache.insert(2, 2);

    // Current: 2, 1. Size 2.
    cache.insert(3, 3); // Eviction (1 is LRU since 2 was inserted last... wait)
    // 1 inserted. MRU: 1.
    // Get 1. MRU: 1.
    // Insert 2. MRU: 2, 1.
    // Insert 3. Evict 1. MRU: 3, 2.

    let m = cache.metrics();
    assert_eq!(m.hits, 1);
    assert_eq!(m.misses, 1);
    assert_eq!(m.evictions, 1);
    assert_eq!(m.size, 2);
}

#[test]
fn test_clear() {
    let cache = LruCache::new(2);
    cache.insert(1, 1);
    cache.clear();
    assert_eq!(cache.len(), 0);
    assert_eq!(cache.get(&1), None);
}
