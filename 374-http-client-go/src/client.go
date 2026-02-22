package httpclient

import (
	"net/http"
	"time"
)

// Client is a custom HTTP client with retry, circuit breaker, and middleware support.
type Client struct {
	httpClient     *http.Client
	retryCount     int
	retryWaitBase  time.Duration
	retryMaxWait   time.Duration
	circuitBreaker *CircuitBreaker
	middlewares    []Middleware
}

// Option defines a functional option for configuring the Client.
type Option func(*Client)

// New creates a new Client with the provided options.
func New(opts ...Option) *Client {
	// Default configuration
	c := &Client{
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
		retryCount:    0,
		retryWaitBase: 100 * time.Millisecond,
		retryMaxWait:  2 * time.Second,
		middlewares:   []Middleware{},
	}

	for _, opt := range opts {
		opt(c)
	}

	// Build the transport chain
	c.buildTransport()

	return c
}

// WithTimeout sets the timeout for the underlying http.Client.
func WithTimeout(timeout time.Duration) Option {
	return func(c *Client) {
		c.httpClient.Timeout = timeout
	}
}

// WithRetry configures the retry mechanism.
func WithRetry(count int, baseWait, maxWait time.Duration) Option {
	return func(c *Client) {
		c.retryCount = count
		c.retryWaitBase = baseWait
		c.retryMaxWait = maxWait
	}
}

// WithCircuitBreaker sets the circuit breaker for the client.
func WithCircuitBreaker(cb *CircuitBreaker) Option {
	return func(c *Client) {
		c.circuitBreaker = cb
	}
}

// WithMiddleware adds middleware to the client.
func WithMiddleware(mw ...Middleware) Option {
	return func(c *Client) {
		c.middlewares = append(c.middlewares, mw...)
	}
}

// Do executes the HTTP request.
func (c *Client) Do(req *http.Request) (*http.Response, error) {
	return c.httpClient.Do(req)
}

// buildTransport constructs the middleware chain and assigns it to the http.Client.
func (c *Client) buildTransport() {
	base := c.httpClient.Transport
	if base == nil {
		base = http.DefaultTransport
	}

	// 1. Start with the Retry RoundTripper which wraps the base transport.
	// The retry logic needs to be the innermost (closest to the network)
	// or close to it, to retry network failures.
	var current http.RoundTripper = &retryRoundTripper{
		next:       base,
		maxRetries: c.retryCount,
		baseWait:   c.retryWaitBase,
		maxWait:    c.retryMaxWait,
	}

	// 2. Wrap with Circuit Breaker if configured.
	// If CB is open, we fail fast before retrying.
	if c.circuitBreaker != nil {
		current = &circuitBreakerRoundTripper{
			next: current,
			cb:   c.circuitBreaker,
		}
	}

	// 3. Wrap with User Middlewares.
	// These are executed first (e.g., logging, auth).
	// We iterate in reverse to apply them in the correct order:
	// middlewares[0] wraps middlewares[1] ... wraps current.
	for i := len(c.middlewares) - 1; i >= 0; i-- {
		current = c.middlewares[i](current)
	}

	c.httpClient.Transport = current
}
