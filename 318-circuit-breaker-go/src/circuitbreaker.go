package circuitbreaker

import (
	"errors"
	"sync"
	"time"
)

// State represents the state of the circuit breaker.
type State int

const (
	// StateClosed represents a closed circuit where requests are allowed.
	StateClosed State = iota
	// StateOpen represents an open circuit where requests are rejected.
	StateOpen
	// StateHalfOpen represents a half-open circuit where a probe request is allowed.
	StateHalfOpen
)

func (s State) String() string {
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

var (
	// ErrCircuitOpen is returned when execution is rejected because the circuit is open.
	ErrCircuitOpen = errors.New("circuit breaker is open")
)

// Config holds the configuration for the CircuitBreaker.
type Config struct {
	// FailureThreshold is the number of consecutive failures allowed before opening the circuit.
	FailureThreshold uint32
	// RecoveryTimeout is the duration to wait before attempting to recover (Half-Open).
	RecoveryTimeout time.Duration
}

// Metrics holds the runtime metrics of the CircuitBreaker.
type Metrics struct {
	TotalRequests   uint64
	TotalSuccesses  uint64
	TotalFailures   uint64
	TotalRejected   uint64
	CurrentState    State
	ConsecutiveFailures uint32
}

// CircuitBreaker implements the Circuit Breaker pattern.
type CircuitBreaker struct {
	mu              sync.Mutex
	state           State
	failures        uint32 // Consecutive failures
	threshold       uint32
	timeout         time.Duration
	lastFailureTime time.Time

	// Metrics
	totalRequests  uint64
	totalSuccesses uint64
	totalFailures  uint64
	totalRejected  uint64
}

// New creates a new CircuitBreaker with the given configuration.
func New(c Config) *CircuitBreaker {
	if c.FailureThreshold == 0 {
		c.FailureThreshold = 5
	}
	if c.RecoveryTimeout == 0 {
		c.RecoveryTimeout = 60 * time.Second
	}
	return &CircuitBreaker{
		state:     StateClosed,
		threshold: c.FailureThreshold,
		timeout:   c.RecoveryTimeout,
	}
}

// Execute runs the given function if the circuit is closed or half-open.
// It returns the result of the function or an error.
func (cb *CircuitBreaker) Execute(action func() (interface{}, error)) (interface{}, error) {
	cb.mu.Lock()

	if cb.state == StateOpen {
		if time.Since(cb.lastFailureTime) >= cb.timeout {
			cb.state = StateHalfOpen
		} else {
			cb.totalRejected++
			cb.mu.Unlock()
			return nil, ErrCircuitOpen
		}
	} else if cb.state == StateHalfOpen {
		// Already half-open, meaning a probe is in progress. Reject this one.
		cb.totalRejected++
		cb.mu.Unlock()
		return nil, ErrCircuitOpen
	}

	cb.totalRequests++
	cb.mu.Unlock()

	// Execute the action
	result, err := action()

	cb.mu.Lock()
	defer cb.mu.Unlock()

	if err != nil {
		cb.totalFailures++
		if cb.state == StateHalfOpen {
			// Probe failed, go back to Open
			cb.state = StateOpen
			cb.lastFailureTime = time.Now()
		} else if cb.state == StateClosed {
			cb.failures++
			if cb.failures >= cb.threshold {
				cb.state = StateOpen
				cb.lastFailureTime = time.Now()
			}
		}
		return result, err
	}

	// Success
	cb.totalSuccesses++
	if cb.state == StateHalfOpen {
		cb.state = StateClosed
		cb.failures = 0
	} else if cb.state == StateClosed {
		cb.failures = 0
	}

	return result, nil
}

// State returns the current state of the circuit breaker.
func (cb *CircuitBreaker) State() State {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	return cb.state
}

// Metrics returns the current metrics of the circuit breaker.
func (cb *CircuitBreaker) Metrics() Metrics {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	return Metrics{
		TotalRequests:       cb.totalRequests,
		TotalSuccesses:      cb.totalSuccesses,
		TotalFailures:       cb.totalFailures,
		TotalRejected:       cb.totalRejected,
		CurrentState:        cb.state,
		ConsecutiveFailures: cb.failures,
	}
}
