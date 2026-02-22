package httpclient

import (
	"log"
	"net/http"
	"time"
)

// LoggingMiddleware returns a middleware that logs request details and duration.
func LoggingMiddleware(next http.RoundTripper) http.RoundTripper {
	return &loggingRoundTripper{next: next}
}

type loggingRoundTripper struct {
	next http.RoundTripper
}

func (l *loggingRoundTripper) RoundTrip(req *http.Request) (*http.Response, error) {
	start := time.Now()
	log.Printf("Request: %s %s", req.Method, req.URL)

	resp, err := l.next.RoundTrip(req)

	duration := time.Since(start)
	if err != nil {
		log.Printf("Error: %s %s (%v) - %v", req.Method, req.URL, duration, err)
	} else {
		log.Printf("Response: %s %s %d (%v)", req.Method, req.URL, resp.StatusCode, duration)
	}

	return resp, err
}
