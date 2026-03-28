# 374-http-client-go

A robust HTTP client for Go with retry (exponential backoff), circuit breaker, timeout management, middleware support, and request logging.

## Features

- **Retry Mechanism**: Exponential backoff with jitter for transient failures.
- **Circuit Breaker**: Prevents cascading failures by stopping requests to failing services.
- **Middleware Chain**: Customizable request/response processing pipeline.
- **Logging**: Built-in request logging middleware.
- **Connection Reuse**: Efficiently reuses underlying TCP connections via `net/http`.
- **Context Support**: Fully respects `context.Context` for cancellation and timeouts.

## Installation

```bash
go get github.com/yourusername/374-http-client-go
```

## Usage

### Basic Usage

```go
package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"

	httpclient "github.com/yourusername/374-http-client-go/src"
)

func main() {
	// Create a new client with default settings
	client := httpclient.New()

	req, _ := http.NewRequest("GET", "https://api.example.com/data", nil)
	resp, err := client.Do(req)
	if err != nil {
		log.Fatal(err)
	}
	defer resp.Body.Close()

	fmt.Println("Status:", resp.Status)
}
```

### Advanced Usage (Retry, Circuit Breaker, Middleware)

```go
package main

import (
	"context"
	"log"
	"net/http"
	"time"

	httpclient "github.com/yourusername/374-http-client-go/src"
)

func main() {
	// Configure Circuit Breaker
	cb := httpclient.NewCircuitBreaker(5, 10*time.Second)

	// Create a client with all features enabled
	client := httpclient.New(
		httpclient.WithTimeout(5 * time.Second),
		httpclient.WithRetry(3, 100*time.Millisecond, 2*time.Second),
		httpclient.WithCircuitBreaker(cb),
		httpclient.WithMiddleware(httpclient.LoggingMiddleware),
	)

	req, _ := http.NewRequest("GET", "https://api.example.com/unstable", nil)

	resp, err := client.Do(req)
	if err != nil {
		log.Printf("Request failed: %v", err)
		return
	}
	defer resp.Body.Close()

	log.Printf("Success: %d", resp.StatusCode)
}
```

## API Reference

### Client Configuration

- `New(opts ...Option) *Client`: Creates a new client.
- `WithTimeout(d time.Duration)`: Sets the request timeout.
- `WithRetry(count int, baseWait, maxWait time.Duration)`: Configures retry logic.
- `WithCircuitBreaker(cb *CircuitBreaker)`: Attaches a circuit breaker.
- `WithMiddleware(mw ...Middleware)`: Adds middleware to the chain.

### Circuit Breaker

- `NewCircuitBreaker(maxFailures int, resetTimeout time.Duration)`: Creates a new circuit breaker.
- `ErrCircuitBreakerOpen`: Error returned when the circuit is open.

### Middleware

- `Middleware`: `func(http.RoundTripper) http.RoundTripper`
- `LoggingMiddleware`: Logs request method, URL, status, and duration.
