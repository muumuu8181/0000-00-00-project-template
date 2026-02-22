# Architecture

This document describes the design and internal structure of `384-trie-ts`.

## Trie Data Structure

A Trie (or Prefix Tree) is a tree-based data structure used for efficient retrieval of keys in a large dataset of strings. It is particularly effective for prefix-based searches and autocomplete functionality.

### Core Component: `TrieNode`

Each node in the Trie is represented by a `TrieNode<T>` instance, which contains:
- `children`: A `Map<string, TrieNode<T>>` storing child nodes, indexed by character.
- `value`: The generic value (`T`) associated with the key ending at this node.
- `isEndOfWord`: A boolean flag indicating if this node marks the end of a valid key.
- `score`: An optional numeric score used for ranking autocomplete results.

### `Map` vs Object/Array

We chose `Map` for storing children because:
- **Keys**: Supports any string character, including unicode.
- **Performance**: Generally faster for dynamic key sets compared to plain objects.
- **Iteration**: Provides cleaner iteration semantics.

### Methods and Complexity

#### `insert(key, value, score)`
- **Time Complexity**: O(L), where L is the length of the key.
- **Space Complexity**: O(L) in the worst case (creating a new branch).

#### `search(key)`
- **Time Complexity**: O(L).
- **Space Complexity**: O(1).

#### `delete(key)`
- **Time Complexity**: O(L).
- **Space Complexity**: O(L) due to recursion stack.
- Uses recursive post-order traversal to prune nodes that are no longer needed (have no children and are not end-of-word).

#### `startsWith(prefix)`
- **Time Complexity**: O(P), where P is the length of the prefix.
- **Space Complexity**: O(1).

#### `autocomplete(prefix)`
- **Time Complexity**: O(P + N), where P is prefix length and N is the number of nodes in the subtree.
- **Space Complexity**: O(N) for recursion stack and result storage.
- Uses DFS (Depth-First Search) to traverse the subtree starting from the prefix node. Results are collected and then sorted by score.
- **Note**: Sorting adds O(M log M) where M is the number of results found. `limit` slices the sorted array but sorting happens on the full set of matches. For very large datasets, a more optimized approach (e.g., storing top-K scores at each node) could be considered, but current implementation prioritizes simplicity and flexibility.

### Serialization

- `toJSON()`: Recursively converts the Trie structure into a plain JSON object (`TrieJSON`).
- `fromJSON()`: Reconstructs the Trie structure from the JSON object.

## Design Decisions

- **Generic Value**: The Trie supports storing any type of value `T` with the key, making it useful for more than just set membership (e.g., key-value store with prefix capabilities).
- **Scoring**: Integrating `score` directly into the node allows for simple ranking without external data structures.
- **Empty String**: The implementation treats empty string as a valid key (root node), which can be useful for certain applications.
