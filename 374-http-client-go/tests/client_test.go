package tests

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	httpclient "374-http-client-go/src"
)

func TestClient_Success(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	client := httpclient.New()
	req, _ := http.NewRequest("GET", ts.URL, nil)
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}
}

func TestClient_Retry(t *testing.T) {
	var attempts int32
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&attempts, 1)
		if atomic.LoadInt32(&attempts) < 3 {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	// Retry 3 times.
	// Expect: 1st (fail) -> 2nd (fail) -> 3rd (success). Total 3 attempts.
	client := httpclient.New(
		httpclient.WithRetry(3, 10*time.Millisecond, 50*time.Millisecond),
	)

	req, _ := http.NewRequest("GET", ts.URL, nil)
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.StatusCode)
	}

	if got := atomic.LoadInt32(&attempts); got != 3 {
		t.Errorf("expected 3 attempts, got %d", got)
	}
}

func TestClient_CircuitBreaker(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer ts.Close()

	cb := httpclient.NewCircuitBreaker(2, 200*time.Millisecond)
	client := httpclient.New(
		httpclient.WithCircuitBreaker(cb),
		// Disable retries to test CB directly
		httpclient.WithRetry(0, 0, 0),
	)

	req, _ := http.NewRequest("GET", ts.URL, nil)

	// 1. First failure
	client.Do(req)
	// 2. Second failure -> CB should open
	client.Do(req)

	// 3. Third request -> Should fail immediately with CB Open error
	_, err := client.Do(req)
	if err == nil || !errors.Is(err, httpclient.ErrCircuitBreakerOpen) {
		t.Errorf("expected circuit breaker open error, got %v", err)
	}

	// 4. Wait for reset timeout
	time.Sleep(300 * time.Millisecond)

	// 5. Next request -> Should be allowed (Half-Open)
	// Mock server still returns 500, so it should fail and reopen CB
	resp, err := client.Do(req)
	// It's allowed to go through, server returns 500.
	if err != nil {
		// It might be a network error if server closed
	} else {
		if resp.StatusCode != 500 {
			t.Errorf("expected 500, got %d", resp.StatusCode)
		}
		resp.Body.Close()
	}

	// 6. Next request -> Should be Open again
	_, err = client.Do(req)
	if err == nil || !errors.Is(err, httpclient.ErrCircuitBreakerOpen) {
		t.Errorf("expected circuit breaker open error again, got %v", err)
	}
}

func TestClient_Timeout(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(100 * time.Millisecond)
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	client := httpclient.New(
		httpclient.WithTimeout(50 * time.Millisecond),
	)

	req, _ := http.NewRequest("GET", ts.URL, nil)
	_, err := client.Do(req)

	if err == nil {
		t.Fatal("expected timeout error, got nil")
	}
	// Check if error is timeout-related (context deadline exceeded or client timeout)
}

func TestClient_Middleware(t *testing.T) {
	var callOrder []string

	mw1 := func(next http.RoundTripper) http.RoundTripper {
		return &testRT{next: next, name: "mw1", order: &callOrder}
	}
	mw2 := func(next http.RoundTripper) http.RoundTripper {
		return &testRT{next: next, name: "mw2", order: &callOrder}
	}

	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	defer ts.Close()

	client := httpclient.New(
		httpclient.WithMiddleware(mw1, mw2),
	)

	req, _ := http.NewRequest("GET", ts.URL, nil)
	client.Do(req)

	// Expected order: mw1 -> mw2 -> (impl) -> mw2 return -> mw1 return
	// We only track "enter".
	if len(callOrder) != 2 {
		t.Fatalf("expected 2 middleware calls, got %d", len(callOrder))
	}
	if callOrder[0] != "mw1" || callOrder[1] != "mw2" {
		t.Errorf("unexpected call order: %v", callOrder)
	}
}

type testRT struct {
	next  http.RoundTripper
	name  string
	order *[]string
}

func (t *testRT) RoundTrip(req *http.Request) (*http.Response, error) {
	*t.order = append(*t.order, t.name)
	return t.next.RoundTrip(req)
}
