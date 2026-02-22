/**
 * Options for configuring the LRU Cache.
 */
export interface LRUCacheOptions<K, V> {
  /** Maximum number of items the cache can hold. Must be greater than 0. */
  maxSize: number;
  /** Time to live in milliseconds for each item. If not provided, items do not expire. */
  ttl?: number;
  /** Callback function invoked when an item is evicted due to size limit or expiration. */
  onEvict?: (key: K, value: V) => void;
}

/**
 * Metrics for cache usage.
 */
export interface LRUCacheMetrics {
  hits: number;
  misses: number;
  evictions: number;
  size: number;
  maxSize: number;
}

interface CacheEntry<V> {
  value: V;
  expiry: number | null;
}

export class InvalidConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidConfigurationError";
  }
}

/**
 * A Least Recently Used (LRU) Cache implementation with support for TTL,
 * configurable max size, eviction callbacks, and metrics.
 */
export class LRUCache<K, V> {
  private cache: Map<K, CacheEntry<V>>;
  private maxSize: number;
  private ttl: number | undefined;
  private onEvict: ((key: K, value: V) => void) | undefined;
  private metrics: { hits: number; misses: number; evictions: number };

  /**
   * Creates an instance of LRUCache.
   * @param options Configuration options.
   */
  constructor(options: LRUCacheOptions<K, V>) {
    if (options.maxSize <= 0) {
      throw new InvalidConfigurationError("maxSize must be greater than 0");
    }
    this.maxSize = options.maxSize;
    this.ttl = options.ttl;
    this.onEvict = options.onEvict;
    this.cache = new Map();
    this.metrics = { hits: 0, misses: 0, evictions: 0 };
  }

  /**
   * Adds or updates a value in the cache.
   * Updates the recency of the item.
   * @param key The key to store.
   * @param value The value to store.
   * @param options Optional override options for this specific entry (e.g., custom TTL).
   */
  set(key: K, value: V): void {
    // If key exists, remove it first to update order
    if (this.cache.has(key)) {
      this.internalDelete(key, false); // Do not trigger eviction callback on overwrite
    }

    const expiry = this.ttl ? Date.now() + this.ttl : null;
    this.cache.set(key, { value, expiry });

    // Check size limit
    if (this.cache.size > this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.evict(oldestKey);
      }
    }
  }

  /**
   * Retrieves a value from the cache.
   * Updates the recency of the item.
   * @param key The key to retrieve.
   * @returns The value, or undefined if not found or expired.
   */
  get(key: K): V | undefined {
    const entry = this.cache.get(key);

    if (!entry) {
      this.metrics.misses++;
      return undefined;
    }

    // Check expiry
    if (entry.expiry && Date.now() > entry.expiry) {
      this.metrics.misses++;
      this.evict(key);
      return undefined;
    }

    // Update recency by re-inserting
    this.cache.delete(key);
    this.cache.set(key, entry);

    this.metrics.hits++;
    return entry.value;
  }

  /**
   * Retrieves a value without updating its recency or metrics.
   * @param key The key to retrieve.
   * @returns The value, or undefined if not found or expired.
   */
  peek(key: K): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;

    if (entry.expiry && Date.now() > entry.expiry) {
      return undefined;
    }

    return entry.value;
  }

  /**
   * Checks if a key exists in the cache and is valid (not expired).
   * Does not update recency.
   * @param key The key to check.
   */
  has(key: K): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (entry.expiry && Date.now() > entry.expiry) return false;
    return true;
  }

  /**
   * Removes a key from the cache.
   * @param key The key to remove.
   * @returns True if the key existed and was removed, false otherwise.
   */
  delete(key: K): boolean {
    return this.internalDelete(key, false);
  }

  private internalDelete(key: K, isEviction: boolean): boolean {
    const entry = this.cache.get(key);
    if (entry) {
      this.cache.delete(key);
      if (isEviction) {
        this.metrics.evictions++;
        if (this.onEvict) {
          this.onEvict(key, entry.value);
        }
      }
      return true;
    }
    return false;
  }

  /**
   * Clears all items from the cache.
   */
  clear(): void {
    this.cache.clear();
    this.metrics = { hits: 0, misses: 0, evictions: 0 };
  }

  /**
   * Manually removes all expired items from the cache.
   */
  prune(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiry && now > entry.expiry) {
        this.evict(key);
      }
    }
  }

  /**
   * Resizes the cache. If the new size is smaller than the current number of items,
   * evicts the least recently used items until the limit is met.
   * @param newSize The new maximum size.
   */
  resize(newSize: number): void {
    if (newSize <= 0) {
      throw new InvalidConfigurationError("maxSize must be greater than 0");
    }
    this.maxSize = newSize;
    while (this.cache.size > this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.evict(oldestKey);
      }
    }
  }

  /**
   * Returns current cache metrics.
   */
  getMetrics(): LRUCacheMetrics {
    return {
      ...this.metrics,
      size: this.cache.size,
      maxSize: this.maxSize,
    };
  }

  private evict(key: K): void {
    this.internalDelete(key, true);
  }
}
