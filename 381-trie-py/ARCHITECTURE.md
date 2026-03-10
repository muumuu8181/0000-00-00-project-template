# Architecture

This project implements a standard Trie and a Compressed Trie (Radix Tree) in Python.

## Standard Trie (`Trie`)

The Standard Trie is implemented in `src/trie/trie.py`.
Each node is a `TrieNode` containing:
- `children`: A dictionary mapping single characters to child `TrieNode` objects.
- `value`: Optional data associated with the end of a word (e.g., score, frequency).
- `is_end_of_word`: A boolean flag indicating if this node represents a complete word.

### Complexity

- **Insert**: O(L), where L is the length of the key. Each character is traversed or created.
- **Search**: O(L). Each character is traversed.
- **Delete**: O(L). Recursive traversal to prune nodes.
- **Autocomplete**: O(P + V), where P is prefix length and V is the size of the subtree (visited nodes). Results are sorted O(N log N) where N is number of results.

### Space Complexity

O(N * M), where N is the number of keys and M is the average key length. In worst case (no shared prefixes), each character takes a node.

## Compressed Trie (`CompressedTrie`)

The Compressed Trie (Radix Tree/Patricia Trie) is implemented in `src/trie/compressed.py`.
It merges nodes that have only one child. Edges are labeled with strings instead of single characters.

Each node (`CompressedTrieNode`) contains:
- `children`: A dictionary mapping string edge labels to child nodes.
- `value`: Optional data.
- `is_end_of_word`: Boolean flag.

### Operations

- **Insert**: Traverses matching prefixes on edges. Splits edges when a partial match occurs. Merges or extends when full match occurs.
- **Delete**: Removes key. If a node becomes single-child after deletion, it merges with its child to maintain compression.
- **Search**: Matches string edges.

### Complexity

- **Insert**: O(L). Comparison is done on edge labels.
- **Search**: O(L).
- **Space**: Optimized. O(K), where K is the total number of characters in all keys, but significantly reduced number of nodes compared to Standard Trie for long strings or sparse data.

## Implementation Details

- **Serialization**: Both implementations support `to_dict()` and `from_dict()` for JSON-compatible serialization.
- **Type Hinting**: Fully typed with `mypy` strict mode.
- **Testing**: Comprehensive tests with `pytest` covering normal, edge, and boundary cases.
