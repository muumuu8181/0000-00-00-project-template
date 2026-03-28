# Architecture

## Core Data Structure: KVStore

The `KVStore` class implements a Least Recently Used (LRU) cache with Time-To-Live (TTL) expiry.

### LRU Eviction Algorithm

To achieve **O(1)** time complexity for `get`, `set`, and `delete` operations, we use a combination of:

1.  **Hash Map (`Map<string, Node<T>>`)**: Provides O(1) access to cache entries by key.
2.  **Doubly Linked List**: Maintains the order of access.
    *   **Head**: Most recently used item.
    *   **Tail**: Least recently used item.

**Operations:**

-   **Get(key)**:
    -   Look up node in Map.
    -   If found, move node to Head of the list.
    -   Return value.

-   **Set(key, value)**:
    -   If key exists: Update value, update TTL, move to Head.
    -   If new key:
        -   If capacity reached: Remove Tail (least recent), delete from Map.
        -   Create new node, add to Head, add to Map.

-   **Delete(key)**:
    -   Remove node from Map.
    -   Remove node from Linked List (update prev/next pointers).

### TTL Expiry

TTL (Time To Live) is handled lazily:

-   Each node stores an absolute `expiry` timestamp.
-   On `get(key)`, we check if `current_time > expiry`.
-   If expired, we delete the key immediately and return `null`.
-   This avoids the overhead of active background scanning, ensuring O(1) behavior is strictly maintained during access.

### Persistence

Data is persisted to a JSON file.

-   **Save**: Iterates from Tail (oldest) to Head (newest) and writes to an array.
    -   Format: `[{ key, value, expiry }, ...]`
-   **Load**: Reads the array and inserts items into the store.
    -   Since items are ordered Oldest -> Newest in the file, loading them sequentially naturally reconstructs the LRU order (last item loaded becomes Head/Most Recent).

## HTTP Server

-   Built using Node.js native `http` module for minimal overhead.
-   Handles JSON parsing for request bodies.
-   Maps HTTP verbs to `KVStore` operations:
    -   `GET` -> `store.get()`
    -   `PUT` -> `store.set()`
    -   `DELETE` -> `store.delete()`
