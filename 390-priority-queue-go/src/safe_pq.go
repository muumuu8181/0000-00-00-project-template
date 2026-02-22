package pq

import (
	"cmp"
	"sync"
)

// SafePriorityQueue is a thread-safe wrapper around PriorityQueue.
// It uses a sync.RWMutex to ensure concurrent access safety.
type SafePriorityQueue[T any, P cmp.Ordered] struct {
	pq *PriorityQueue[T, P]
	mu sync.RWMutex
}

// NewSafePriorityQueue creates a new thread-safe PriorityQueue.
// If minHeap is true, the item with the smallest priority comes first.
// If minHeap is false, the item with the largest priority comes first.
func NewSafePriorityQueue[T any, P cmp.Ordered](minHeap bool) *SafePriorityQueue[T, P] {
	return &SafePriorityQueue[T, P]{
		pq: NewPriorityQueue[T, P](minHeap),
	}
}

// Len returns the number of elements in the collection.
func (spq *SafePriorityQueue[T, P]) Len() int {
	spq.mu.RLock()
	defer spq.mu.RUnlock()
	return spq.pq.Len()
}

// PushItem adds an item with the given value and priority to the queue.
// It returns the created Item, which can be used for Update or Remove operations.
func (spq *SafePriorityQueue[T, P]) PushItem(value T, priority P) *Item[T, P] {
	spq.mu.Lock()
	defer spq.mu.Unlock()
	return spq.pq.PushItem(value, priority)
}

// PopItem removes and returns the item with the highest/lowest priority.
func (spq *SafePriorityQueue[T, P]) PopItem() (T, P, error) {
	spq.mu.Lock()
	defer spq.mu.Unlock()
	return spq.pq.PopItem()
}

// Peek returns the item with the highest/lowest priority without removing it.
func (spq *SafePriorityQueue[T, P]) Peek() (T, P, error) {
	spq.mu.RLock()
	defer spq.mu.RUnlock()
	return spq.pq.Peek()
}

// Update modifies the priority and value of an Item in the queue.
// This operation is thread-safe.
func (spq *SafePriorityQueue[T, P]) Update(item *Item[T, P], value T, priority P) error {
	spq.mu.Lock()
	defer spq.mu.Unlock()
	return spq.pq.Update(item, value, priority)
}

// Remove removes the item from the queue.
// This operation is thread-safe.
func (spq *SafePriorityQueue[T, P]) Remove(item *Item[T, P]) error {
	spq.mu.Lock()
	defer spq.mu.Unlock()
	return spq.pq.Remove(item)
}
