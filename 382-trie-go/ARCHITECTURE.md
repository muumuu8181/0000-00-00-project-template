# Architecture: Compressed Radix Trie

This library implements a **Compressed Radix Trie** (also known as Patricia Trie) in Go, with support for generic value types.

## Data Structure

The core structure is the `Node` struct:

```go
type Node[T any] struct {
    Path     string
    Children map[byte]*Node[T]
    Value    T
    IsTerm   bool
}
```

### Key Components

- **Path Compression**: Instead of storing one character per node (standard Trie), each node stores a string segment (`Path`). This reduces memory usage and traversal depth.
- **Children Map**: Children are stored in a map keyed by the first byte of their path. This allows O(1) lookup for the correct edge to traverse.
- **Generics**: The Trie is generic (`Trie[T]`), allowing it to store any data type (integers, strings, structs, etc.).
- **IsTerm Flag**: Indicates if the node represents a complete key. Internal nodes created solely for splitting paths have `IsTerm = false`.

## Algorithms

### Insertion

Insertion involves traversing the trie matching the key against node paths.
1.  **Match**: If the key matches a node's full path, traverse to the child.
2.  **Split**: If the key partially matches a node's path (e.g., node has "apple", key is "apply", match is "appl"), the node is split.
    - The original node is truncated to the common prefix ("appl").
    - A new child is created with the suffix of the original path ("e").
    - A new child is created for the remaining part of the new key ("y").
3.  **Add**: If no match is found, a new child node is created.

**Complexity**: O(k), where k is the length of the key.

### Search (`Get`)

Traversal matches the key segments against node paths. If a full match occurs and `IsTerm` is true, the value is returned.

**Complexity**: O(k).

### Deletion

Deletion removes the key and potentially compresses the tree.
1.  **Unmark**: The node matching the key has `IsTerm` set to `false`.
2.  **Remove**: If the node has no children, it is removed from its parent.
3.  **Merge**: If a node (after deletion or child removal) has exactly one child and is not a terminal node, it is merged with its child.
    - Parent Path + Child Path -> New Merged Path.
    - This maintains the "compressed" property.

**Complexity**: O(k).

### Iteration / Autocomplete (`Walk`)

1.  Traverse to the node covering the given prefix.
2.  Perform a Depth-First Search (DFS) from that node.
3.  Reconstruct full keys by accumulating paths during traversal.
4.  Children are sorted lexicographically during traversal to ensure deterministic output order.

## JSON Serialization

The struct fields are exported with `json` tags, allowing standard `encoding/json` to serialize the trie into a nested object structure. This preserves the internal compressed structure.
