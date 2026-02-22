package logparser

import (
	"time"
)

// LogEntry represents a parsed log line.
type LogEntry struct {
	// Timestamp is the time the log was generated.
	Timestamp time.Time `json:"timestamp"`

	// Level is the log level (e.g., INFO, ERROR), if available.
	Level string `json:"level,omitempty"`

	// Message is the main log message, if available.
	Message string `json:"message,omitempty"`

	// Fields contains all extracted fields from the log.
	// This includes standard fields like remote_addr, request, etc.
	Fields map[string]interface{} `json:"fields"`

	// Raw is the original log line.
	Raw string `json:"raw"`
}

// Parser is the interface that all log parsers must implement.
type Parser interface {
	// Parse parses a single log line and returns a LogEntry.
	Parse(line string) (*LogEntry, error)
}
