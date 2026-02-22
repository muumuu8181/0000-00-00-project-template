# 320-circuit-breaker-ts

A robust Circuit Breaker implementation in TypeScript for Node.js applications. This library helps prevent cascading failures in distributed systems by stopping the execution of operations that are likely to fail.

## Features

- **State Machine:** Implements Closed, Open, and Half-Open states.
- **Configurable:** Customizable failure thresholds and reset timeouts.
- **Async Wrapper:** Simple `fire` method to wrap async function execution.
- **Event Driven:** Emits events for state changes (`open`, `close`, `halfOpen`) and operation outcomes (`success`, `failure`).
- **TypeScript:** Built with strict TypeScript for type safety.

## Installation

```bash
npm install 320-circuit-breaker-ts
```

## Usage

```typescript
import { CircuitBreaker, CircuitBreakerOpenError } from "320-circuit-breaker-ts";

// Initialize the circuit breaker
const breaker = new CircuitBreaker({
  failureThreshold: 3, // Open after 3 failures
  resetTimeout: 5000, // Wait 5 seconds before trying again
});

// Listen to events
breaker.on("open", () => console.warn("Circuit is OPEN! Stopping requests."));
breaker.on("close", () => console.log("Circuit is CLOSED. Resuming normal operation."));
breaker.on("halfOpen", () => console.log("Circuit is HALF-OPEN. Testing service health."));

// Define an async operation (e.g., API call)
const fetchData = async () => {
  // ... implementation
  return "data";
};

// Execute via the breaker
async function main() {
  try {
    const result = await breaker.fire(fetchData);
    console.log("Result:", result);
  } catch (err) {
    if (err instanceof CircuitBreakerOpenError) {
      console.error("Request blocked by Circuit Breaker");
    } else {
      console.error("Request failed:", err);
    }
  }
}

main();
```

## API Reference

### `new CircuitBreaker(options)`

Creates a new CircuitBreaker instance.

- `options.failureThreshold` (number, default: `5`): The number of consecutive failures required to trip the circuit from CLOSED to OPEN.
- `options.resetTimeout` (number, default: `10000`): The time in milliseconds to wait in the OPEN state before transitioning to HALF_OPEN.

### `breaker.fire<T>(action: () => Promise<T>): Promise<T>`

Executes the provided async function within the circuit breaker logic.

- **Returns:** A Promise that resolves with the result of `action`.
- **Throws:** `CircuitBreakerOpenError` if the circuit is OPEN, or the original error if `action` fails.

### `breaker.getState(): CircuitBreakerState`

Returns the current state of the circuit breaker (`CLOSED`, `OPEN`, `HALF_OPEN`).

### Events

The `CircuitBreaker` extends `EventEmitter` and emits the following events:

- `success`: Emitted when an operation succeeds.
- `failure`: Emitted when an operation fails.
- `open`: Emitted when the state transitions to OPEN.
- `close`: Emitted when the state transitions to CLOSED.
- `halfOpen`: Emitted when the state transitions to HALF_OPEN.

## License

MIT
