package pq

import (
	"cmp"
	"container/heap"
	"errors"
)

var (
	// ErrQueueEmpty is returned when attempting to pop or peek from an empty queue.
	ErrQueueEmpty = errors.New("priority queue is empty")
	// ErrItemNotFound is returned when attempting to update or remove an item not in the queue.
	ErrItemNotFound = errors.New("item not found in queue")
)

// PriorityQueue implements a priority queue using a binary heap.
// It implements heap.Interface.
type PriorityQueue[T any, P cmp.Ordered] struct {
	items []*Item[T, P]
	// minHeap determines if the queue is a min-heap (true) or max-heap (false).
	minHeap bool
}

// NewPriorityQueue creates a new PriorityQueue.
// If minHeap is true, the item with the smallest priority comes first.
// If minHeap is false, the item with the largest priority comes first.
func NewPriorityQueue[T any, P cmp.Ordered](minHeap bool) *PriorityQueue[T, P] {
	return &PriorityQueue[T, P]{
		items:   make([]*Item[T, P], 0),
		minHeap: minHeap,
	}
}

// Len returns the number of elements in the collection.
func (pq *PriorityQueue[T, P]) Len() int {
	return len(pq.items)
}

// Less reports whether the element with index i should sort before the element with index j.
func (pq *PriorityQueue[T, P]) Less(i, j int) bool {
	p1 := pq.items[i].Priority
	p2 := pq.items[j].Priority
	if pq.minHeap {
		return p1 < p2
	}
	return p1 > p2
}

// Swap swaps the elements with indexes i and j.
func (pq *PriorityQueue[T, P]) Swap(i, j int) {
	pq.items[i], pq.items[j] = pq.items[j], pq.items[i]
	pq.items[i].index = i
	pq.items[j].index = j
}

// Push pushes the element x onto the heap.
// This implements heap.Interface and should not be used directly.
// Use PushItem instead.
func (pq *PriorityQueue[T, P]) Push(x any) {
	n := len(pq.items)
	item := x.(*Item[T, P])
	item.index = n
	pq.items = append(pq.items, item)
}

// Pop removes and returns the minimum element (according to Less) from the heap.
// This implements heap.Interface and should not be used directly.
// Use PopItem instead.
func (pq *PriorityQueue[T, P]) Pop() any {
	old := pq.items
	n := len(old)
	item := old[n-1]
	old[n-1] = nil  // avoid memory leak
	item.index = -1 // for safety
	pq.items = old[0 : n-1]
	return item
}

// PushItem adds an item with the given value and priority to the queue.
// It returns the created Item, which can be used for Update or Remove operations.
func (pq *PriorityQueue[T, P]) PushItem(value T, priority P) *Item[T, P] {
	item := &Item[T, P]{
		Value:    value,
		Priority: priority,
	}
	heap.Push(pq, item)
	return item
}

// PopItem removes and returns the item with the highest/lowest priority.
func (pq *PriorityQueue[T, P]) PopItem() (T, P, error) {
	if pq.Len() == 0 {
		var zeroT T
		var zeroP P
		return zeroT, zeroP, ErrQueueEmpty
	}
	item := heap.Pop(pq).(*Item[T, P])
	return item.Value, item.Priority, nil
}

// Peek returns the item with the highest/lowest priority without removing it.
func (pq *PriorityQueue[T, P]) Peek() (T, P, error) {
	if pq.Len() == 0 {
		var zeroT T
		var zeroP P
		return zeroT, zeroP, ErrQueueEmpty
	}
	item := pq.items[0]
	return item.Value, item.Priority, nil
}

// Update modifies the priority and value of an Item in the queue.
// This operation is efficient (O(log n)).
func (pq *PriorityQueue[T, P]) Update(item *Item[T, P], value T, priority P) error {
	if item.index == -1 {
		return ErrItemNotFound
	}
	// Check if item belongs to this queue (simple check via bounds, but imperfect)
	// Ideally we trust the user or check if pq.items[item.index] == item
	if item.index >= len(pq.items) || pq.items[item.index] != item {
		return ErrItemNotFound
	}

	item.Value = value
	item.Priority = priority
	heap.Fix(pq, item.index)
	return nil
}

// Remove removes the item from the queue.
func (pq *PriorityQueue[T, P]) Remove(item *Item[T, P]) error {
	if item.index == -1 {
		return ErrItemNotFound
	}
	if item.index >= len(pq.items) || pq.items[item.index] != item {
		return ErrItemNotFound
	}
	heap.Remove(pq, item.index)
	return nil
}
