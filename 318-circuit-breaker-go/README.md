# Circuit Breaker (Go)

A thread-safe, configurable Circuit Breaker implementation in Go.

## Features

- **States**: Closed, Open, Half-Open.
- **Configurable**: Failure threshold, recovery timeout.
- **Thread-safe**: Uses `sync.Mutex` for concurrent access.
- **Metrics**: Tracks requests, successes, failures, and rejections.

## Installation

```bash
go get github.com/username/repo/318-circuit-breaker-go
```

## Usage

```go
package main

import (
    "fmt"
    "time"
    cb "github.com/username/repo/318-circuit-breaker-go/src"
)

func main() {
    config := cb.Config{
        FailureThreshold: 3,
        RecoveryTimeout:  5 * time.Second,
    }
    breaker := cb.New(config)

    // Execute a function
    result, err := breaker.Execute(func() (interface{}, error) {
        // Your logic here
        // e.g., HTTP request
        return "success", nil
    })

    if err != nil {
        if err == cb.ErrCircuitOpen {
            fmt.Println("Circuit is open, skipping execution")
        } else {
            fmt.Printf("Execution failed: %v\n", err)
        }
    } else {
        fmt.Printf("Result: %v\n", result)
    }
}
```

## API

### Types

-   `Config`: Configuration for the breaker (Threshold, Timeout).
-   `State`: Enum for Closed (0), Open (1), HalfOpen (2).
-   `Metrics`: Struct containing runtime stats.

### Methods

#### `New(Config) *CircuitBreaker`
Creates a new CircuitBreaker instance.

#### `Execute(func() (interface{}, error)) (interface{}, error)`
Executes the provided function.
-   If **Closed**: Runs function. Updates stats based on result.
-   If **Open**: Checks timeout.
    -   If timeout passed: Transitions to **Half-Open** and runs function.
    -   If timeout not passed: Returns `ErrCircuitOpen`.
-   If **Half-Open**: Rejects call with `ErrCircuitOpen` (probe in progress).

#### `State() State`
Returns the current state.

#### `Metrics() Metrics`
Returns a snapshot of current metrics (TotalRequests, TotalSuccesses, TotalFailures, TotalRejected, CurrentState, ConsecutiveFailures).
