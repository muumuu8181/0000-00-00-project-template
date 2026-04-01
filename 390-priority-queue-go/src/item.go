package pq

import "cmp"

// Item represents an item in the priority queue.
type Item[T any, P cmp.Ordered] struct {
	Value    T
	Priority P
	// index is needed by update and is maintained by the heap.Interface methods.
	index int
}

// Index returns the index of the item in the heap.
func (i *Item[T, P]) Index() int {
	return i.index
}
