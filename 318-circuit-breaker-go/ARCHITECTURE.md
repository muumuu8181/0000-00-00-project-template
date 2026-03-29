# Architecture

## Overview

The Circuit Breaker pattern implementation uses a thread-safe state machine to manage request flow based on failure rates. It prevents cascading failures by quickly rejecting requests when a service is deemed unavailable.

## State Machine

The Circuit Breaker operates in three states:

### 1. Closed (Initial State)

- **Behavior**: Requests are allowed to pass through.
- **Success**: Resets the consecutive failure counter.
- **Failure**: Increments the consecutive failure counter.
- **Transition**: If `failures >= FailureThreshold`, the state changes to **Open** and the `lastFailureTime` is recorded.

### 2. Open

- **Behavior**: Requests fail immediately without executing the wrapped function.
- **Return Value**: `ErrCircuitOpen`.
- **Transition**:
  - The breaker checks if `time.Since(lastFailureTime) >= RecoveryTimeout`.
  - If the timeout has passed, the *next* request transitions the state to **Half-Open** and executes as a probe.
  - If the timeout has not passed, it remains **Open**.

### 3. Half-Open

- **Behavior**: A single probe request is allowed to determine if the upstream service has recovered.
- **Concurrent Requests**: Any other requests arriving while the probe is executing are rejected (`ErrCircuitOpen`) to prevent flooding the service before recovery is confirmed.
- **Success**: If the probe succeeds, the state transitions to **Closed**, and failure counters are reset.
- **Failure**: If the probe fails, the state transitions back to **Open**, and the `lastFailureTime` is updated (resetting the recovery timer).

## Thread Safety

Thread safety is achieved using `sync.Mutex`.

- **State Protection**: All reads and writes to the state (`state`, `failures`, `lastFailureTime`) are protected by a mutex lock.
- **Execution**: The user-provided function is executed *outside* the critical section (lock is released before execution) to ensure that slow requests do not block other goroutines from checking the circuit state.
- **Metrics**: Counters (`totalRequests`, `totalSuccesses`, etc.) are updated atomically (under the same mutex lock) to ensure consistency.

## Complexity

- **Time Complexity**: O(1) overhead per request (mutex lock/unlock + simple arithmetic checks).
- **Space Complexity**: O(1) constant space for state and configuration.

## Data Structures

- **Config**: Stores static configuration (Threshold, Timeout).
- **CircuitBreaker**: The main struct holding the mutex, current state, failure counters, and metrics.
- **Metrics**: A snapshot struct returned by the `Metrics()` method for observability.
