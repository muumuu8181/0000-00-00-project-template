# Architecture

This document describes the internal design and algorithms of the HTTP Client Library.

## Overview

The library is designed as a modular TypeScript HTTP client wrapping `undici`. It provides advanced resilience patterns (Retry, Circuit Breaker) and extensibility (Interceptors).

## Class Structure

- **HttpClient**: The main entry point. It manages configuration, interceptors, and the request lifecycle.
- **CircuitBreaker**: Implements the Circuit Breaker pattern to prevent cascading failures.
- **InterceptorManager**: Manages a stack of interceptors for requests and responses.
- **Retry Logic**: Implemented as a higher-order function `withRetry` that wraps the request execution.

## Algorithms

### Circuit Breaker

The Circuit Breaker is implemented as a state machine with three states:

1.  **CLOSED**: Normal operation. Requests pass through. Failures are counted. If failures exceed `failureThreshold`, state transitions to **OPEN**.
2.  **OPEN**: Requests fail immediately with `CircuitBreakerOpenError`. After `resetTimeout` elapses, state transitions to **HALF_OPEN** on the next request.
3.  **HALF_OPEN**: Allows a single request to pass as a probe.
    -   If successful: State transitions to **CLOSED**, failure count resets.
    -   If failed: State transitions back to **OPEN**.

Data structures:
-   `state`: Enum (CLOSED, OPEN, HALF_OPEN)
-   `failures`: Counter
-   `lastFailureTime`: Timestamp

### Retry with Backoff

The retry mechanism uses a loop with exponential backoff and jitter.

Algorithm:
1.  Attempt request.
2.  If success, return result.
3.  If failure:
    -   Check if error is retryable (Network error, 5xx status).
    -   Check if `attempts < retries`.
    -   If not retryable or max retries reached, throw error.
    -   Calculate delay: `baseDelay * 2^(attempts) + random_jitter`.
    -   Wait for delay.
    -   Increment attempts and loop.

### Interceptor Chain

Interceptors are implemented as a promise chain.

Request Flow:
1.  Start with `Promise.resolve(config)`.
2.  Chain request interceptors: `promise.then(interceptor.onFulfilled, interceptor.onRejected)`.
3.  Chain dispatch function: `promise.then(dispatchRequest)`.
4.  Chain response interceptors: `promise.then(interceptor.onFulfilled, interceptor.onRejected)`.

This ensures that interceptors can transform configuration before the request and transform the response (or handle errors) after the request.

## Dependencies

-   **undici**: Used as the underlying HTTP client for high performance.
