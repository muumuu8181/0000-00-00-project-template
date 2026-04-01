#[derive(Debug, Clone, Copy, Default)]
pub struct CacheMetrics {
    /// Number of cache hits
    pub hits: u64,
    /// Number of cache misses
    pub misses: u64,
    /// Number of items evicted due to capacity
    pub evictions: u64,
    /// Number of items currently in cache
    pub size: usize,
    /// Maximum capacity of the cache
    pub capacity: usize,
}

impl CacheMetrics {
    pub fn hit_rate(&self) -> f64 {
        let total = self.hits + self.misses;
        if total == 0 {
            0.0
        } else {
            self.hits as f64 / total as f64
        }
    }
}
