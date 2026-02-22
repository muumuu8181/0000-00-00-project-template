package circuitbreaker_test

import (
	"errors"
	"sync"
	"testing"
	"time"

	cb "github.com/username/repo/318-circuit-breaker-go/src"
)

func TestCircuitBreaker_NormalExecution(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 2,
		RecoveryTimeout:  1 * time.Second,
	}
	breaker := cb.New(c)

	result, err := breaker.Execute(func() (interface{}, error) {
		return "success", nil
	})

	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if result != "success" {
		t.Errorf("expected result 'success', got %v", result)
	}

	if breaker.State() != cb.StateClosed {
		t.Errorf("expected state Closed, got %v", breaker.State())
	}
}

func TestCircuitBreaker_OpenOnFailures(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 2,
		RecoveryTimeout:  1 * time.Second,
	}
	breaker := cb.New(c)

	// Fail 1
	_, err := breaker.Execute(func() (interface{}, error) {
		return nil, errors.New("fail")
	})
	if err == nil {
		t.Fatal("expected error")
	}
	if breaker.State() != cb.StateClosed {
		t.Errorf("expected state Closed, got %v", breaker.State())
	}

	// Fail 2
	_, err = breaker.Execute(func() (interface{}, error) {
		return nil, errors.New("fail")
	})
	if err == nil {
		t.Fatal("expected error")
	}

	// Should be Open now
	if breaker.State() != cb.StateOpen {
		t.Errorf("expected state Open, got %v", breaker.State())
	}
}

func TestCircuitBreaker_RejectInOpenState(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 1,
		RecoveryTimeout:  1 * time.Minute,
	}
	breaker := cb.New(c)

	// Trip it
	breaker.Execute(func() (interface{}, error) { return nil, errors.New("fail") })

	// Try execute
	_, err := breaker.Execute(func() (interface{}, error) { return "ok", nil })
	if err != cb.ErrCircuitOpen {
		t.Fatalf("expected ErrCircuitOpen, got %v", err)
	}
}

func TestCircuitBreaker_HalfOpenRecovery(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 1,
		RecoveryTimeout:  100 * time.Millisecond,
	}
	breaker := cb.New(c)

	// Trip
	breaker.Execute(func() (interface{}, error) { return nil, errors.New("fail") })
	if breaker.State() != cb.StateOpen {
		t.Fatal("should be open")
	}

	// Wait for timeout
	time.Sleep(150 * time.Millisecond)

	// Next call should probe (Half-Open)
	// We want success to close it.
	result, err := breaker.Execute(func() (interface{}, error) {
		return "recovered", nil
	})

	if err != nil {
		t.Fatalf("expected recovery success, got error: %v", err)
	}
	if result != "recovered" {
		t.Errorf("expected 'recovered', got %v", result)
	}

	if breaker.State() != cb.StateClosed {
		t.Errorf("expected state Closed after recovery, got %v", breaker.State())
	}
}

func TestCircuitBreaker_HalfOpenFailure(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 1,
		RecoveryTimeout:  100 * time.Millisecond,
	}
	breaker := cb.New(c)

	// Trip
	breaker.Execute(func() (interface{}, error) { return nil, errors.New("fail") })

	time.Sleep(150 * time.Millisecond)

	// Next call probes, but fails
	_, err := breaker.Execute(func() (interface{}, error) {
		return nil, errors.New("fail again")
	})

	if err == nil {
		t.Fatal("expected error")
	}

	if breaker.State() != cb.StateOpen {
		t.Errorf("expected state Open after failed recovery, got %v", breaker.State())
	}
}

func TestCircuitBreaker_Concurrency(t *testing.T) {
	c := cb.Config{
		FailureThreshold: 1000,
		RecoveryTimeout:  1 * time.Second,
	}
	breaker := cb.New(c)

	var wg sync.WaitGroup
	concurrency := 50

	// Concurrent successes
	for i := 0; i < concurrency; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			breaker.Execute(func() (interface{}, error) {
				time.Sleep(1 * time.Millisecond)
				return "ok", nil
			})
		}()
	}
	wg.Wait()

	metrics := breaker.Metrics()
	// TotalRequests is incremented under lock, so it should match exactly.
	// But it counts attempts passed the circuit check.
	// Since threshold is high, all should pass.
	if metrics.TotalRequests != uint64(concurrency) {
		t.Errorf("expected %d requests, got %d", concurrency, metrics.TotalRequests)
	}
	if metrics.TotalSuccesses != uint64(concurrency) {
		t.Errorf("expected %d successes, got %d", concurrency, metrics.TotalSuccesses)
	}
}
