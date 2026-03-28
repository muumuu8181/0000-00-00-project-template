package httpclient

import (
	"math"
	"math/rand"
	"net/http"
	"time"
)

// retryRoundTripper implements http.RoundTripper with retry logic.
type retryRoundTripper struct {
	next       http.RoundTripper
	maxRetries int
	baseWait   time.Duration
	maxWait    time.Duration
}

// RoundTrip executes the request and retries on failure.
func (rt *retryRoundTripper) RoundTrip(req *http.Request) (*http.Response, error) {
	var resp *http.Response
	var err error

	for i := 0; i <= rt.maxRetries; i++ {
		// 1. Check Context Cancellation
		if ctx := req.Context(); ctx != nil {
			if err := ctx.Err(); err != nil {
				return nil, err
			}
		}

		// 2. Backoff before retry (skip for first attempt)
		if i > 0 {
			wait := rt.backoff(i)
			select {
			case <-time.After(wait):
			case <-req.Context().Done():
				return nil, req.Context().Err()
			}
		}

		// 3. Rewind Request Body if necessary
		if i > 0 && req.Body != nil {
			if req.GetBody == nil {
				// Cannot rewind body, so we cannot retry.
				// Return the last error/response.
				return resp, err
			}
			newBody, err := req.GetBody()
			if err != nil {
				return nil, err
			}
			req.Body = newBody
		}

		// 4. Execute Request
		resp, err = rt.next.RoundTrip(req)

		// 5. Check if we should retry
		if !rt.shouldRetry(resp, err) {
			return resp, err
		}

		// 6. Cleanup before next retry
		// If we got a response but decided to retry (e.g. 500 status),
		// we must close the body to ensure connection reuse/cleanup.
		if resp != nil {
			resp.Body.Close() // consume? usually Close is enough for simple cases, but strictly one should read until EOF.
			// However, for 500 errors, we often don't care about the body.
		}
	}

	// Return the result of the last attempt
	return resp, err
}

// backoff calculates the wait time for the current attempt using exponential backoff with jitter.
func (rt *retryRoundTripper) backoff(attempt int) time.Duration {
	// Formula: min(maxWait, base * 2^(attempt-1))
	exp := math.Pow(2, float64(attempt-1))
	wait := float64(rt.baseWait) * exp

	if wait > float64(rt.maxWait) {
		wait = float64(rt.maxWait)
	}

	// Add Jitter: Randomize between [0.5 * wait, 1.5 * wait] or similar.
	// Common strategy: "Full Jitter" -> random(0, wait)
	// Let's use Full Jitter as it spreads out load effectively.
	return time.Duration(rand.Float64() * wait)
}

// shouldRetry determines whether a request should be retried based on error or status code.
func (rt *retryRoundTripper) shouldRetry(resp *http.Response, err error) bool {
	// Network errors (e.g., DNS, timeout) should be retried.
	if err != nil {
		return true
	}

	if resp == nil {
		return true
	}

	// HTTP 429 (Too Many Requests) -> Retry
	if resp.StatusCode == 429 {
		return true
	}

	// HTTP 5xx (Server Errors) -> Retry
	// 501 (Not Implemented) should probably NOT be retried.
	if resp.StatusCode >= 500 && resp.StatusCode != http.StatusNotImplemented {
		return true
	}

	return false
}
