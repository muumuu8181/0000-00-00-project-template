package domain

import "time"

// LogLevel represents the severity of a log entry.
type LogLevel string

const (
	LevelDebug   LogLevel = "DEBUG"
	LevelInfo    LogLevel = "INFO"
	LevelWarn    LogLevel = "WARN"
	LevelError   LogLevel = "ERROR"
	LevelUnknown LogLevel = "UNKNOWN"
)

// LogEntry represents a structured log line.
type LogEntry struct {
	Timestamp time.Time `json:"timestamp"`
	Level     LogLevel  `json:"level"`
	Message   string    `json:"message"`
	Raw       string    `json:"raw"`
	Source    string    `json:"source,omitempty"`
}
