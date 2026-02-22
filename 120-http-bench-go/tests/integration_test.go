package tests

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/generic/http-bench-go/src/loadgen"
)

func TestIntegration_Basic(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(10 * time.Millisecond) // Simulate work
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	config := loadgen.Config{
		URL:         ts.URL,
		Concurrency: 2,
		Duration:    200 * time.Millisecond,
		RateLimit:   0, // Unlimited
	}

	lg := loadgen.New(config)
	report := lg.Run(context.Background())

	if report.TotalRequests == 0 {
		t.Error("expected > 0 requests")
	}
	if report.TotalErrors > 0 {
		t.Errorf("expected 0 errors, got %d", report.TotalErrors)
	}
	// Duration might be slightly longer than requested due to workers finishing
	if report.Duration < 200*time.Millisecond {
		t.Errorf("expected duration >= 200ms, got %v", report.Duration)
	}
}

func TestIntegration_RateLimit(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	rate := 10
	duration := 1 * time.Second
	config := loadgen.Config{
		URL:         ts.URL,
		Concurrency: 2,
		Duration:    duration,
		RateLimit:   rate,
	}

	lg := loadgen.New(config)
	report := lg.Run(context.Background())

	// Expect roughly 10 requests. Allow margin of error (e.g., +/- 2)
	// Rate limiter is precise but startup/shutdown takes time.
	// With 10 req/s for 1s, we expect 10-11 requests.
	if report.TotalRequests < 8 || report.TotalRequests > 12 {
		t.Errorf("expected ~10 requests (8-12), got %d", report.TotalRequests)
	}
}

func TestIntegration_Errors(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer ts.Close()

	config := loadgen.Config{
		URL:         ts.URL,
		Concurrency: 1,
		Duration:    100 * time.Millisecond,
		RateLimit:   100,
	}

	lg := loadgen.New(config)
	report := lg.Run(context.Background())

	if report.TotalRequests == 0 {
		t.Error("expected > 0 requests")
	}
	// All requests should be errors (HTTP 500 treated as error)
	if report.TotalErrors != report.TotalRequests {
		t.Errorf("expected all errors, got %d errors out of %d requests", report.TotalErrors, report.TotalRequests)
	}
}
