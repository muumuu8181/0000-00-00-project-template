package buffer

import (
	"log-shipper/src/domain"
	"sync"
)

type Buffer struct {
	mu    sync.Mutex
	items []*domain.LogEntry
}

func NewBuffer() *Buffer {
	return &Buffer{
		items: make([]*domain.LogEntry, 0),
	}
}

func (b *Buffer) Add(entry *domain.LogEntry) {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.items = append(b.items, entry)
}

func (b *Buffer) GetBatch(size int) []*domain.LogEntry {
	b.mu.Lock()
	defer b.mu.Unlock()

	if len(b.items) == 0 {
		return nil
	}

	if size > len(b.items) {
		size = len(b.items)
	}

	batch := make([]*domain.LogEntry, size)
	copy(batch, b.items[:size])
	return batch
}

func (b *Buffer) RemoveFirst(count int) {
	b.mu.Lock()
	defer b.mu.Unlock()

	if count > len(b.items) {
		b.items = make([]*domain.LogEntry, 0)
		return
	}
	// Optimization to avoid memory leak with slice references?
	// The underlying array might grow.
	// Often better to reallocate if capacity is huge but length is small.
	// But for this MVP, slicing is fine.
	b.items = b.items[count:]
}

func (b *Buffer) Size() int {
	b.mu.Lock()
	defer b.mu.Unlock()
	return len(b.items)
}
