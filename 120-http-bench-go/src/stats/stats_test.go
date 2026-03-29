package stats

import (
	"errors"
	"testing"
	"time"
)

func TestStats_Add(t *testing.T) {
	s := New()
	s.Add(100*time.Millisecond, nil)
	s.Add(0, errors.New("some error"))

	report := s.Finalize()
	if report.TotalRequests != 2 {
		t.Errorf("expected 2 total requests, got %d", report.TotalRequests)
	}
	if report.TotalErrors != 1 {
		t.Errorf("expected 1 error, got %d", report.TotalErrors)
	}
}

func TestStats_Percentiles(t *testing.T) {
	s := New()
	// Add 100 durations: 1ms to 100ms
	for i := 1; i <= 100; i++ {
		s.Add(time.Duration(i)*time.Millisecond, nil)
	}

	r := s.Finalize()

	if r.Min != 1*time.Millisecond {
		t.Errorf("expected Min 1ms, got %v", r.Min)
	}
	if r.Max != 100*time.Millisecond {
		t.Errorf("expected Max 100ms, got %v", r.Max)
	}
	// With 100 sorted items 1..100:
	// P50 (0.50) -> index 49 -> 50ms
	if r.P50 != 50*time.Millisecond {
		t.Errorf("expected P50 50ms, got %v", r.P50)
	}
	// P95 (0.95) -> index 94 -> 95ms
	if r.P95 != 95*time.Millisecond {
		t.Errorf("expected P95 95ms, got %v", r.P95)
	}
	// P99 (0.99) -> index 98 -> 99ms
	if r.P99 != 99*time.Millisecond {
		t.Errorf("expected P99 99ms, got %v", r.P99)
	}
}

func TestStats_Empty(t *testing.T) {
	s := New()
	r := s.Finalize()
	if r.TotalRequests != 0 {
		t.Errorf("expected 0 requests, got %d", r.TotalRequests)
	}
	if r.Min != 0 {
		t.Errorf("expected 0 Min, got %v", r.Min)
	}
}
