# Architecture

This document describes the internal design and algorithm of the `320-circuit-breaker-ts` library.

## State Machine

The Circuit Breaker operates as a Finite State Machine (FSM) with three distinct states:

### 1. CLOSED

The normal operating state where requests are allowed to pass through to the underlying service.

- **Behavior:** All calls to `fire()` execute the wrapped function.
- **On Success:** The failure counter is reset to 0.
- **On Failure:** The failure counter is incremented. If `failureCount` reaches `failureThreshold`, the state transitions to `OPEN`.

### 2. OPEN

The circuit is tripped, preventing requests from reaching the failing service to allow it time to recover.

- **Behavior:** All calls to `fire()` immediately throw a `CircuitBreakerOpenError` without executing the wrapped function.
- **Transition:** Upon entering this state, a `nextAttempt` timestamp is calculated (`Date.now() + resetTimeout`).
- **Timeout:** When a request is made and the current time exceeds `nextAttempt`, the state transitions to `HALF_OPEN`.

### 3. HALF_OPEN

A probationary state where the circuit allows requests to test if the underlying service has recovered.

- **Behavior:** Calls to `fire()` execute the wrapped function.
- **On Success:** The service is deemed healthy. The state transitions to `CLOSED`, and failure counters are reset.
- **On Failure:** The service is still unstable. The state transitions back to `OPEN`, and the timeout timer restarts.

## Data Structures

The `CircuitBreaker` class maintains the following internal state:

- `state`: Current state (`CLOSED` | `OPEN` | `HALF_OPEN`).
- `failureCount`: Integer tracking consecutive failures in the `CLOSED` state.
- `nextAttempt`: Timestamp (milliseconds) indicating when the circuit can attempt a retry.
- `failureThreshold`: Configuration constant for the failure limit.
- `resetTimeout`: Configuration constant for the wait duration.

## Algorithm Complexity

- **Time Complexity:** O(1) per request. All state checks, counter increments, and transitions are constant-time operations.
- **Space Complexity:** O(1). The memory footprint is constant and minimal, storing only primitive values for counters and configuration.

## Concurrency Model

The implementation uses a "lazy" transition strategy for the `OPEN` -> `HALF_OPEN` change.

- The transition occurs reactively when a request arrives after the timeout period.
- This design simplifies the implementation by avoiding background timers or intervals.
- In high-concurrency scenarios, multiple requests might enter the `HALF_OPEN` state simultaneously (race condition). This is intentional and acceptable behavior ("leaky bucket" probing), allowing a small burst of traffic to verify service health rather than serializing requests.
