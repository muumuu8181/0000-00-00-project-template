package logparser

// FilterFunc returns true if the log entry should be included in the stream.
type FilterFunc func(*LogEntry) bool

// Filter filters a stream of ParseResult using the provided function.
// It returns a new channel containing only entries that pass the filter.
// Errors in the input stream are passed through unchanged.
// The returned channel is closed when the input channel is closed.
func Filter(in <-chan ParseResult, fn FilterFunc) <-chan ParseResult {
	out := make(chan ParseResult)
	go func() {
		defer close(out)
		for res := range in {
			if res.Error != nil {
				out <- res
				continue
			}
			// Should ensure Entry is not nil before calling fn
			if res.Entry == nil {
				continue
			}
			if fn(res.Entry) {
				out <- res
			}
		}
	}()
	return out
}
