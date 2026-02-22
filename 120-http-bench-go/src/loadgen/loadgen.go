package loadgen

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"sync"
	"time"

	"github.com/generic/http-bench-go/src/stats"
)

// Config configures the load generator.
type Config struct {
	URL         string
	Concurrency int
	Duration    time.Duration
	RateLimit   int // Requests per second. 0 = unlimited.
	Headers     []string // "Key: Value" strings
}

// LoadGenerator generates HTTP load.
type LoadGenerator struct {
	config Config
	stats  *stats.Stats
	client *http.Client
}

// New creates a new LoadGenerator.
func New(config Config) *LoadGenerator {
	return &LoadGenerator{
		config: config,
		stats:  stats.New(),
		client: &http.Client{
			Transport: &http.Transport{
				MaxIdleConns:        config.Concurrency,
				MaxIdleConnsPerHost: config.Concurrency,
				DisableKeepAlives:   false,
			},
			Timeout: 30 * time.Second, // Per-request timeout
		},
	}
}

// Run executes the load test.
func (lg *LoadGenerator) Run(ctx context.Context) stats.Report {
	// Enforce test duration via context
	ctx, cancel := context.WithTimeout(ctx, lg.config.Duration)
	defer cancel()

	var wg sync.WaitGroup
	limitCh := make(chan struct{})

	// Rate limiter
	if lg.config.RateLimit > 0 {
		go func() {
			rate := float64(lg.config.RateLimit)
			// interval per request
			interval := time.Duration(float64(time.Second) / rate)
			ticker := time.NewTicker(interval)
			defer ticker.Stop()
			for {
				select {
				case <-ctx.Done():
					close(limitCh) // Signal workers to stop if they are waiting
					return
				case <-ticker.C:
					select {
					case limitCh <- struct{}{}:
					case <-ctx.Done():
						close(limitCh)
						return
					}
				}
			}
		}()
	} else {
		close(limitCh) // Closed channel yields immediately -> unlimited
	}

	// Start workers
	for i := 0; i < lg.config.Concurrency; i++ {
		wg.Add(1)
		go lg.worker(ctx, &wg, limitCh)
	}

	wg.Wait()
	return lg.stats.Finalize()
}

func (lg *LoadGenerator) worker(ctx context.Context, wg *sync.WaitGroup, limitCh <-chan struct{}) {
	defer wg.Done()

	// Parse headers once
	headers := make(map[string]string)
	for _, h := range lg.config.Headers {
		parts := splitHeader(h)
		if len(parts) == 2 {
			headers[parts[0]] = parts[1]
		}
	}

	for {
		// Wait for rate limit or context
		select {
		case <-ctx.Done():
			return
		case _, ok := <-limitCh:
			if !ok && lg.config.RateLimit > 0 {
				return
			}
		}

		lg.doRequest(ctx, headers)
	}
}

func (lg *LoadGenerator) doRequest(ctx context.Context, headers map[string]string) {
	req, err := http.NewRequestWithContext(ctx, "GET", lg.config.URL, nil)
	if err != nil {
		// Should not happen for valid URL
		lg.stats.Add(0, err)
		return
	}

	for k, v := range headers {
		req.Header.Add(k, v)
	}

	start := time.Now()
	resp, err := lg.client.Do(req)
	duration := time.Since(start)

	if err != nil {
		// Ignore errors caused by test duration expiration
		if errors.Is(err, context.DeadlineExceeded) || errors.Is(err, context.Canceled) {
			return
		}
		lg.stats.Add(duration, err)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		lg.stats.Add(duration, fmt.Errorf("HTTP %d", resp.StatusCode))
	} else {
		lg.stats.Add(duration, nil)
	}
}

func splitHeader(h string) []string {
	// Simple split by first colon
	for i := 0; i < len(h); i++ {
		if h[i] == ':' {
			key := h[:i]
			val := h[i+1:]
			// trim spaces
			if len(val) > 0 && val[0] == ' ' {
				val = val[1:]
			}
			return []string{key, val}
		}
	}
	return nil
}
