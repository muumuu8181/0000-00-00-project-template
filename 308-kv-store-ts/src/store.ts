import fs from 'fs/promises';
import path from 'path';

interface Node<T> {
  key: string;
  value: T;
  expiry: number | null;
  prev: Node<T> | null;
  next: Node<T> | null;
}

export class KVStore<T = unknown> {
  private map: Map<string, Node<T>>;
  private head: Node<T> | null;
  private tail: Node<T> | null;
  private capacity: number;

  constructor(capacity: number = 1000) {
    this.capacity = capacity;
    this.map = new Map();
    this.head = null;
    this.tail = null;
  }

  /**
   * Retrieves a value from the store.
   * Returns null if key not found or expired.
   */
  public get(key: string): T | null {
    const node = this.map.get(key);
    if (!node) {
      return null;
    }

    // Check expiry
    if (node.expiry !== null && Date.now() > node.expiry) {
      this.delete(key);
      return null;
    }

    // Move to head (most recently used)
    this.moveToHead(node);

    return node.value;
  }

  /**
   * Sets a value in the store with an optional TTL (in seconds).
   */
  public set(key: string, value: T, ttlSeconds?: number): void {
    const expiry = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
    const existingNode = this.map.get(key);

    if (existingNode) {
      existingNode.value = value;
      existingNode.expiry = expiry;
      this.moveToHead(existingNode);
    } else {
      if (this.map.size >= this.capacity) {
        this.evict();
      }

      const newNode: Node<T> = {
        key,
        value,
        expiry,
        prev: null,
        next: null,
      };

      this.map.set(key, newNode);
      this.addToHead(newNode);
    }
  }

  /**
   * Deletes a key from the store.
   */
  public delete(key: string): boolean {
    const node = this.map.get(key);
    if (!node) {
      return false;
    }

    this.removeNode(node);
    this.map.delete(key);
    return true;
  }

  /**
   * Clears the store.
   */
  public clear(): void {
    this.map.clear();
    this.head = null;
    this.tail = null;
  }

  /**
   * Returns the number of items in the store.
   */
  public size(): number {
    return this.map.size;
  }

  /**
   * Saves the current store state to a JSON file.
   */
  public async save(filepath: string): Promise<void> {
    const data: Array<{ key: string; value: T; expiry: number | null }> = [];

    // Iterate from tail (oldest) to head (newest) so that when we load,
    // we simply add them in order and the LRU structure is preserved/rebuilt naturally.
    // Actually, if we `set` them in order, the last one set becomes head.
    // So we should iterate from tail (least recent) to head (most recent).
    // Let's iterate from tail to head.

    let current = this.tail;
    while (current) {
      // Only save if not expired?
      // User might want strict persistence, but saving expired keys is useless.
      if (current.expiry === null || Date.now() <= current.expiry) {
        data.push({
          key: current.key,
          value: current.value,
          expiry: current.expiry
        });
      }
      current = current.prev; // Move towards head
    }

    // Wait, if I iterate tail -> head:
    // Tail (oldest) is pushed first. Head (newest) is pushed last.
    // When loading:
    // for item in data: store.set(item)
    // First item (oldest) is set.
    // Last item (newest) is set last -> becomes Head.
    // This correctly restores LRU order.

    // Ensure directory exists
    await fs.mkdir(path.dirname(filepath), { recursive: true });
    await fs.writeFile(filepath, JSON.stringify(data, null, 2), 'utf-8');
  }

  /**
   * Loads the store state from a JSON file.
   */
  public async load(filepath: string): Promise<void> {
    try {
      const content = await fs.readFile(filepath, 'utf-8');
      const data = JSON.parse(content) as Array<{ key: string; value: T; expiry: number | null }>;

      this.clear();

      for (const item of data) {
        // We can directly manipulate nodes for efficiency or just use set().
        // Using set() checks capacity, which is good.
        // We need to handle expiry restoration.
        // The saved expiry is a timestamp, but set() takes TTL in seconds.
        // We need a way to set raw expiry or calculate remaining TTL.
        // Let's add a private helper or just manually insert.
        // Manually inserting is safer to replicate exact state.

        if (item.expiry !== null && item.expiry < Date.now()) {
          continue; // Skip expired
        }

        // Ensure no duplicates or dangling nodes in list
        this.delete(item.key);

        const newNode: Node<T> = {
          key: item.key,
          value: item.value,
          expiry: item.expiry,
          prev: null,
          next: null,
        };

        this.map.set(item.key, newNode);
        this.addToHead(newNode);

        // If we exceed capacity during load (e.g. config changed), evict.
        if (this.map.size > this.capacity) {
          this.evict();
        }
      }
    } catch (error: unknown) {
        if ((error as { code?: string }).code === 'ENOENT') {
            // File doesn't exist, start empty
            return;
        }
        throw error;
    }
  }

  // --- Internal Helpers ---

  private addToHead(node: Node<T>): void {
    node.prev = null;
    node.next = this.head;

    if (this.head) {
      this.head.prev = node;
    }
    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  private removeNode(node: Node<T>): void {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }

    node.prev = null;
    node.next = null;
  }

  private moveToHead(node: Node<T>): void {
    if (node === this.head) {
      return;
    }
    this.removeNode(node);
    this.addToHead(node);
  }

  private evict(): void {
    if (!this.tail) {
      return;
    }
    this.delete(this.tail.key);
  }
}
