package logparser

import (
	"encoding/json"
	"fmt"
	"time"
)

// JSONParser parses JSON formatted logs.
type JSONParser struct {
	TimeField  string
	TimeFormat string
}

// NewJSONParser creates a new JSONParser.
func NewJSONParser(timeField string, timeFormat string) *JSONParser {
	return &JSONParser{
		TimeField:  timeField,
		TimeFormat: timeFormat,
	}
}

// Parse implements the Parser interface.
func (p *JSONParser) Parse(line string) (*LogEntry, error) {
	var raw map[string]interface{}
	if err := json.Unmarshal([]byte(line), &raw); err != nil {
		return nil, fmt.Errorf("invalid JSON: %w", err)
	}

	entry := &LogEntry{
		Raw:    line,
		Fields: raw,
	}

	var timestamp time.Time
	var err error

	// Determine which field to use for time
	timeField := "time"
	if p.TimeField != "" {
		timeField = p.TimeField
	} else {
		// Fallback to "timestamp" if "time" is missing and no custom field is set
		if _, ok := raw["time"]; !ok {
			if _, ok := raw["timestamp"]; ok {
				timeField = "timestamp"
			}
		}
	}

	if val, ok := raw[timeField].(string); ok {
		if p.TimeFormat != "" {
			timestamp, err = time.Parse(p.TimeFormat, val)
			if err != nil {
				return nil, fmt.Errorf("failed to parse timestamp '%s' with format '%s': %w", val, p.TimeFormat, err)
			}
		} else {
			// Try RFC3339 by default if no format specified
			timestamp, err = time.Parse(time.RFC3339, val)
			if err != nil {
				// If default fails, maybe it's just a string field, ignore or error?
				// Let's be strict if it looks like a timestamp field.
				// But without explicit format, maybe we should just leave it as zero?
				// Let's leave it as zero if parsing fails without explicit format, unless it's the specified TimeField.
				if p.TimeField != "" {
					return nil, fmt.Errorf("failed to parse timestamp '%s' with default format: %w", val, err)
				}
			}
		}
	}

	entry.Timestamp = timestamp

	// Extract Level
	if lvl, ok := raw["level"].(string); ok {
		entry.Level = lvl
	} else if lvl, ok := raw["severity"].(string); ok {
		entry.Level = lvl
	}

	// Extract Message
	if msg, ok := raw["message"].(string); ok {
		entry.Message = msg
	} else if msg, ok := raw["msg"].(string); ok {
		entry.Message = msg
	}

	return entry, nil
}
