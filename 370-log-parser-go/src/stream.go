package logparser

import (
	"bufio"
	"io"
)

// ParseResult contains a parsed log entry or an error.
type ParseResult struct {
	Entry *LogEntry
	Error error
}

// Stream parses logs from an io.Reader line by line.
// It returns a read-only channel that emits ParseResult objects.
// The channel is closed when the reader is exhausted.
func Stream(r io.Reader, parser Parser) <-chan ParseResult {
	out := make(chan ParseResult)

	// Default buffer size for scanner might be too small for some logs (64k).
	// We can let the user configure it, or just stick to default for now.
	scanner := bufio.NewScanner(r)

	go func() {
		defer close(out)
		for scanner.Scan() {
			line := scanner.Text()
			// Skip empty lines? Maybe parser handles it.
			if line == "" {
				continue
			}

			entry, err := parser.Parse(line)
			out <- ParseResult{Entry: entry, Error: err}
		}
		if err := scanner.Err(); err != nil {
			out <- ParseResult{Error: err}
		}
	}()

	return out
}
