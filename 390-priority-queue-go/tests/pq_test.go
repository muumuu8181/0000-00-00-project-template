package pq_test

import (
	"math/rand"
	"sort"
	"sync"
	"testing"
	"time"

	pq "github.com/generic-software-engineer/390-priority-queue-go/src"
)

func TestMinHeap(t *testing.T) {
	q := pq.NewPriorityQueue[string, int](true)

	items := []struct {
		val  string
		prio int
	}{
		{"A", 3},
		{"B", 1},
		{"C", 2},
		{"D", 5},
		{"E", 4},
	}

	for _, item := range items {
		q.PushItem(item.val, item.prio)
	}

	if q.Len() != 5 {
		t.Errorf("expected len 5, got %d", q.Len())
	}

	expected := []struct {
		val  string
		prio int
	}{
		{"B", 1},
		{"C", 2},
		{"A", 3},
		{"E", 4},
		{"D", 5},
	}

	for _, exp := range expected {
		val, prio, err := q.PopItem()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if val != exp.val || prio != exp.prio {
			t.Errorf("expected %v/%v, got %v/%v", exp.val, exp.prio, val, prio)
		}
	}

	_, _, err := q.PopItem()
	if err != pq.ErrQueueEmpty {
		t.Errorf("expected ErrQueueEmpty, got %v", err)
	}
}

func TestMaxHeap(t *testing.T) {
	q := pq.NewPriorityQueue[string, int](false)

	items := []struct {
		val  string
		prio int
	}{
		{"A", 3},
		{"B", 1},
		{"C", 2},
	}

	for _, item := range items {
		q.PushItem(item.val, item.prio)
	}

	expected := []struct {
		val  string
		prio int
	}{
		{"A", 3},
		{"C", 2},
		{"B", 1},
	}

	for _, exp := range expected {
		val, prio, err := q.PopItem()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if val != exp.val || prio != exp.prio {
			t.Errorf("expected %v/%v, got %v/%v", exp.val, exp.prio, val, prio)
		}
	}
}

func TestPeek(t *testing.T) {
	q := pq.NewPriorityQueue[string, int](true)
	q.PushItem("A", 10)
	q.PushItem("B", 5)

	val, prio, err := q.Peek()
	if err != nil {
		t.Fatal(err)
	}
	if val != "B" || prio != 5 {
		t.Errorf("expected B/5, got %v/%v", val, prio)
	}

	if q.Len() != 2 {
		t.Errorf("Peek should not remove item")
	}
}

func TestUpdate(t *testing.T) {
	q := pq.NewPriorityQueue[string, int](true)
	itemA := q.PushItem("A", 10)
	q.PushItem("B", 20) // itemB unused
	itemC := q.PushItem("C", 30)

	// Update C to be highest priority (lowest value)
	err := q.Update(itemC, "C-Updated", 5)
	if err != nil {
		t.Fatal(err)
	}

	val, prio, err := q.Peek()
	if err != nil {
		t.Fatal(err)
	}
	if val != "C-Updated" || prio != 5 {
		t.Errorf("expected C-Updated/5, got %v/%v", val, prio)
	}

	// Update A to be lower priority (higher value)
	err = q.Update(itemA, "A-Updated", 40)
	if err != nil {
		t.Fatal(err)
	}

	// Order should now be: C(5), B(20), A(40)
	expected := []struct {
		val  string
		prio int
	}{
		{"C-Updated", 5},
		{"B", 20},
		{"A-Updated", 40},
	}

	for _, exp := range expected {
		val, prio, err := q.PopItem()
		if err != nil {
			t.Fatal(err)
		}
		if val != exp.val || prio != exp.prio {
			t.Errorf("expected %v/%v, got %v/%v", exp.val, exp.prio, val, prio)
		}
	}
}

func TestRemove(t *testing.T) {
	q := pq.NewPriorityQueue[string, int](true)
	q.PushItem("A", 10) // itemA unused
	itemB := q.PushItem("B", 20)
	q.PushItem("C", 30) // itemC unused

	err := q.Remove(itemB)
	if err != nil {
		t.Fatal(err)
	}

	if q.Len() != 2 {
		t.Errorf("expected len 2, got %d", q.Len())
	}

	// Should pop A then C
	val, _, _ := q.PopItem()
	if val != "A" {
		t.Errorf("expected A, got %v", val)
	}
	val, _, _ = q.PopItem()
	if val != "C" {
		t.Errorf("expected C, got %v", val)
	}

	// Try removing already removed item
	err = q.Remove(itemB)
	if err == nil {
		t.Error("expected error removing already removed item")
	}
}

func TestSafePriorityQueueConcurrency(t *testing.T) {
	q := pq.NewSafePriorityQueue[int, int](true)
	var wg sync.WaitGroup
	count := 1000

	// Concurrent Push
	wg.Add(count)
	for i := 0; i < count; i++ {
		go func(val int) {
			defer wg.Done()
			q.PushItem(val, val)
		}(i)
	}
	wg.Wait()

	if q.Len() != count {
		t.Errorf("expected len %d, got %d", count, q.Len())
	}

	// Concurrent Pop
	wg.Add(count)
	results := make(chan int, count)
	for i := 0; i < count; i++ {
		go func() {
			defer wg.Done()
			val, _, err := q.PopItem()
			if err == nil {
				results <- val
			}
		}()
	}
	wg.Wait()
	close(results)

	if q.Len() != 0 {
		t.Errorf("expected len 0, got %d", q.Len())
	}

	// Verify all items were popped
	popped := make([]int, 0, count)
	for val := range results {
		popped = append(popped, val)
	}
	sort.Ints(popped)
	if len(popped) != count {
		t.Errorf("expected %d popped items, got %d", count, len(popped))
	}
	for i := 0; i < count; i++ {
		if popped[i] != i {
			t.Errorf("expected %d, got %d", i, popped[i])
		}
	}
}

func TestLargeRandom(t *testing.T) {
	q := pq.NewPriorityQueue[int, int](true)
	count := 10000
	rng := rand.New(rand.NewSource(time.Now().UnixNano()))

	for i := 0; i < count; i++ {
		p := rng.Intn(100000)
		q.PushItem(i, p)
	}

	prevPrio := -1
	for q.Len() > 0 {
		_, prio, _ := q.PopItem()
		if prevPrio != -1 && prio < prevPrio {
			t.Fatalf("priority inversion: %d < %d", prio, prevPrio)
		}
		prevPrio = prio
	}
}
