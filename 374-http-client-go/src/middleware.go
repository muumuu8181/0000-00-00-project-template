package httpclient

import "net/http"

// Middleware is a function that wraps an http.RoundTripper to inject custom logic.
// It follows the decorator pattern.
type Middleware func(next http.RoundTripper) http.RoundTripper

// Chain helper function applies a sequence of middlewares to a base RoundTripper.
// Middlewares are applied in reverse order so that the first middleware in the slice
// becomes the outermost wrapper (executed first).
func Chain(base http.RoundTripper, middlewares ...Middleware) http.RoundTripper {
	if base == nil {
		base = http.DefaultTransport
	}

	for i := len(middlewares) - 1; i >= 0; i-- {
		base = middlewares[i](base)
	}
	return base
}
