# Architecture

This library implements a **Priority Queue** using a **Binary Heap**.

## Data Structure

The core data structure is a dynamic array (slice in Go) representing a binary tree.
For any element at index `i`:
- The left child is at index `2*i + 1`.
- The right child is at index `2*i + 2`.
- The parent is at index `(i - 1) / 2`.

### Heap Property

- **Min-Heap**: The priority of every node is less than or equal to the priorities of its children. The root element is the minimum.
- **Max-Heap**: The priority of every node is greater than or equal to the priorities of its children. The root element is the maximum.

The implementation supports both variants via a boolean flag in the constructor.

## Item Tracking & Decrease-Key

To support efficient `Update` (Decrease-Key) and `Remove` operations in $O(\log n)$ time, we must know the current index of an item in the slice.
Without this, finding an item would take $O(n)$ time.

- The `Item[T, P]` struct contains an internal `index` field.
- The `heap.Interface` implementation updates this `index` whenever elements are swapped (in `Push`, `Pop`, `Swap`).
- The user holds a pointer to the `*Item` returned by `PushItem`.
- `Update` and `Remove` use `item.index` to locate the element and perform `heap.Fix` or `heap.Remove`.

## Thread Safety

The `SafePriorityQueue` wraps the standard `PriorityQueue` with a `sync.RWMutex`.
- **Read Operations** (`Peek`, `Len`): Use `RLock` (shared lock).
- **Write Operations** (`PushItem`, `PopItem`, `Update`, `Remove`): Use `Lock` (exclusive lock).

## Complexity Analysis

| Operation | Time Complexity |
|-----------|-----------------|
| Push      | $O(\log n)$     |
| Pop       | $O(\log n)$     |
| Peek      | $O(1)$          |
| Len       | $O(1)$          |
| Update    | $O(\log n)$     |
| Remove    | $O(\log n)$     |
