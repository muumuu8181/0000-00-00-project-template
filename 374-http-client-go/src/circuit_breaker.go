package httpclient

import (
	"errors"
	"net/http"
	"sync"
	"time"
)

// ErrCircuitBreakerOpen is returned when the circuit breaker rejects a request.
var ErrCircuitBreakerOpen = errors.New("circuit breaker is open")

// CircuitBreakerState represents the state of the circuit breaker.
type CircuitBreakerState int

const (
	StateClosed CircuitBreakerState = iota
	StateOpen
	StateHalfOpen
)

func (s CircuitBreakerState) String() string {
	switch s {
	case StateClosed:
		return "Closed"
	case StateOpen:
		return "Open"
	case StateHalfOpen:
		return "Half-Open"
	default:
		return "Unknown"
	}
}

// CircuitBreaker implements the circuit breaker pattern.
type CircuitBreaker struct {
	MaxFailures  int
	ResetTimeout time.Duration

	mu          sync.Mutex
	state       CircuitBreakerState
	failures    int
	lastFailure time.Time
	probing     bool // tracks if a probe request is in progress during Half-Open state
}

// NewCircuitBreaker creates a new circuit breaker.
func NewCircuitBreaker(maxFailures int, resetTimeout time.Duration) *CircuitBreaker {
	return &CircuitBreaker{
		MaxFailures:  maxFailures,
		ResetTimeout: resetTimeout,
		state:        StateClosed,
	}
}

// Allow checks if a request should be allowed.
// It also handles the transition from Open to Half-Open based on the timeout.
func (cb *CircuitBreaker) Allow() bool {
	cb.mu.Lock()
	defer cb.mu.Unlock()

	switch cb.state {
	case StateClosed:
		return true
	case StateOpen:
		if time.Since(cb.lastFailure) > cb.ResetTimeout {
			cb.state = StateHalfOpen
			cb.probing = true
			return true
		}
		return false
	case StateHalfOpen:
		// In Half-Open state, strictly allow only one probe request.
		if cb.probing {
			return false
		}
		cb.probing = true
		return true
	}
	return false
}

// ReportSuccess records a successful request.
func (cb *CircuitBreaker) ReportSuccess() {
	cb.mu.Lock()
	defer cb.mu.Unlock()

	if cb.state == StateHalfOpen {
		cb.state = StateClosed
		cb.failures = 0
		cb.probing = false
	} else if cb.state == StateClosed {
		cb.failures = 0
	}
}

// ReportFailure records a failed request.
func (cb *CircuitBreaker) ReportFailure() {
	cb.mu.Lock()
	defer cb.mu.Unlock()

	if cb.state == StateClosed {
		cb.failures++
		if cb.failures >= cb.MaxFailures {
			cb.state = StateOpen
			cb.lastFailure = time.Now()
		}
	} else if cb.state == StateHalfOpen {
		cb.state = StateOpen
		cb.lastFailure = time.Now()
		cb.probing = false
	}
}

// State returns the current state of the circuit breaker.
func (cb *CircuitBreaker) State() CircuitBreakerState {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	return cb.state
}

// circuitBreakerRoundTripper integrates the circuit breaker into the request flow.
type circuitBreakerRoundTripper struct {
	next http.RoundTripper
	cb   *CircuitBreaker
}

// RoundTrip executes the request respecting the circuit breaker state.
func (rt *circuitBreakerRoundTripper) RoundTrip(req *http.Request) (*http.Response, error) {
	if !rt.cb.Allow() {
		return nil, ErrCircuitBreakerOpen
	}

	resp, err := rt.next.RoundTrip(req)

	if err != nil {
		rt.cb.ReportFailure()
		return resp, err
	}

	// We treat 5xx errors as failures for the circuit breaker
	if resp.StatusCode >= 500 {
		rt.cb.ReportFailure()
	} else {
		rt.cb.ReportSuccess()
	}

	return resp, nil
}
