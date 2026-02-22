package buffer

import (
	"log-shipper/src/domain"
	"testing"
)

func TestBuffer(t *testing.T) {
	b := NewBuffer()

	// 1. Add
	b.Add(&domain.LogEntry{Message: "1"})
	b.Add(&domain.LogEntry{Message: "2"})
	b.Add(&domain.LogEntry{Message: "3"})

	if b.Size() != 3 {
		t.Errorf("Expected size 3, got %d", b.Size())
	}

	// 2. GetBatch
	batch := b.GetBatch(2)
	if len(batch) != 2 {
		t.Errorf("Expected batch size 2, got %d", len(batch))
	}
	if batch[0].Message != "1" || batch[1].Message != "2" {
		t.Errorf("Incorrect batch items")
	}

	// 3. RemoveFirst
	b.RemoveFirst(2)
	if b.Size() != 1 {
		t.Errorf("Expected size 1 after remove, got %d", b.Size())
	}
	if b.GetBatch(1)[0].Message != "3" {
		t.Errorf("Incorrect remaining item")
	}

	// 4. Overflow remove
	b.RemoveFirst(10)
	if b.Size() != 0 {
		t.Errorf("Expected size 0 after overflow remove, got %d", b.Size())
	}
}
