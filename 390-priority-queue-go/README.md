# Priority Queue (Go)

A generic Priority Queue library for Go 1.21+.
This library provides a standard Priority Queue implementation using `container/heap` with support for:

- **Generics**: Works with any type `T` and any ordered type `P` (int, float, string, etc.).
- **Min/Max Variants**: Easily switch between Min-Heap and Max-Heap.
- **Efficient Updates**: Supports `Decrease-Key` (Update) and `Remove` operations in $O(\log n)$ time.
- **Thread Safety**: Includes a `SafePriorityQueue` wrapper for concurrent use.

## Installation

```bash
go get github.com/generic-software-engineer/390-priority-queue-go
```

## Usage

### Basic Usage

```go
package main

import (
    "fmt"
    pq "github.com/generic-software-engineer/390-priority-queue-go/src"
)

func main() {
    // Create a Min-Priority Queue for strings with int priority
    // true = Min-Heap, false = Max-Heap
    q := pq.NewPriorityQueue[string, int](true)

    q.PushItem("Task A", 3)
    q.PushItem("Task B", 1)
    q.PushItem("Task C", 2)

    val, prio, _ := q.PopItem()
    fmt.Printf("Popped: %s (Priority: %d)\n", val, prio)
    // Output: Popped: Task B (Priority: 1)
}
```

### Decrease Key (Update Priority)

```go
item := q.PushItem("Task X", 10)

// Update priority to 1 (higher priority in Min-Heap)
q.Update(item, "Task X - Urgent", 1)
```

### Thread-Safe Usage

```go
// Create a thread-safe Min-Priority Queue
safeQ := pq.NewSafePriorityQueue[string, int](true)

go func() {
    safeQ.PushItem("Concurrent Task", 5)
}()

val, prio, err := safeQ.PopItem()
```

## API Reference

### Types

- `PriorityQueue[T any, P cmp.Ordered]`: The standard priority queue.
- `SafePriorityQueue[T any, P cmp.Ordered]`: A thread-safe wrapper.
- `Item[T any, P cmp.Ordered]`: Represents an item in the queue.

### Methods

- `NewPriorityQueue(minHeap bool) *PriorityQueue`: Constructor.
- `PushItem(value T, priority P) *Item`: Adds an item. Returns handle for updates.
- `PopItem() (T, P, error)`: Removes and returns the highest priority item.
- `Peek() (T, P, error)`: Returns the highest priority item without removing.
- `Update(item *Item, value T, priority P) error`: Updates an item's value and priority.
- `Remove(item *Item) error`: Removes an item from the queue.
- `Len() int`: Returns the number of items.

## License

MIT
