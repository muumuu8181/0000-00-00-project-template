# Event Emitter Go

A robust, thread-safe, and feature-rich event emitter library for Go.

## Features

- **Topic-based Subscription**: Subscribe to specific topics.
- **Wildcard Support**:
  - `*` matches exactly one segment (e.g., `user.*` matches `user.created`).
  - `#` matches zero or more segments at the end (e.g., `user.#` matches `user.created.failed`).
- **Synchronous & Asynchronous Dispatch**: Choose between blocking `Emit` and non-blocking `EmitAsync`.
- **Middleware Chain**: Intercept events globally before they reach handlers.
- **Once Listeners**: Handlers that automatically unsubscribe after one execution.
- **Type Safety**: Runtime checks ensure handlers match event signatures.
- **Thread Safe**: Safe for concurrent use in goroutines.

## Installation

```bash
go get 342-event-emitter-go
```

## Usage

### Basic Usage

```go
package main

import (
	"fmt"
	emitter "342-event-emitter-go/src"
)

func main() {
	e := emitter.New()

	// Subscribe
	e.Subscribe("user.login", func(username string) {
		fmt.Printf("User logged in: %s\n", username)
	})

	// Emit
	e.Emit("user.login", "alice")
}
```

### Wildcards

```go
e.Subscribe("log.*", func() {
	fmt.Println("Log event received")
})

e.Emit("log.error") // Matches
e.Emit("log.info")  // Matches
```

### Middleware

```go
e.Use(func(topic string, args []interface{}, next func()) {
	fmt.Println("Middleware: Before event")
	next()
	fmt.Println("Middleware: After event")
})
```

### Async Dispatch

```go
e.EmitAsync("heavy.task", data)
```

## API

### `New() *Emitter`
Creates a new Emitter instance.

### `Subscribe(topic string, handler interface{}) (*Subscription, error)`
Registers a handler for the given topic. The handler must be a function.

### `Unsubscribe(sub *Subscription) error`
Removes a specific subscription.

### `Once(topic string, handler interface{}) (*Subscription, error)`
Registers a handler that runs only once.

### `Emit(topic string, args ...interface{}) error`
Synchronously dispatches an event. Handlers are executed sequentially.

### `EmitAsync(topic string, args ...interface{}) error`
Asynchronously dispatches an event. Handlers run in separate goroutines.

### `Use(middleware ...Middleware)`
Adds middleware to the emitter.

## License

MIT
