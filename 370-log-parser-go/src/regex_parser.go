package logparser

import (
	"fmt"
	"regexp"
	"time"
)

// RegexParser parses logs using a regular expression with named capturing groups.
type RegexParser struct {
	Regex      *regexp.Regexp
	TimeFormat string
	TimeField  string
}

// NewRegexParser creates a new RegexParser.
func NewRegexParser(pattern string, timeFormat string, timeField string) (*RegexParser, error) {
	re, err := regexp.Compile(pattern)
	if err != nil {
		return nil, fmt.Errorf("invalid regex pattern: %w", err)
	}
	return &RegexParser{
		Regex:      re,
		TimeFormat: timeFormat,
		TimeField:  timeField,
	}, nil
}

// Parse implements the Parser interface.
func (p *RegexParser) Parse(line string) (*LogEntry, error) {
	matches := p.Regex.FindStringSubmatch(line)
	if matches == nil {
		return nil, fmt.Errorf("line does not match regex")
	}

	fields := make(map[string]interface{})
	subexpNames := p.Regex.SubexpNames()

	var timestamp time.Time
	var parseErr error

	for i, name := range subexpNames {
		// Skip the whole match (index 0) and unnamed groups
		if i == 0 || name == "" {
			continue
		}

		if i >= len(matches) {
			break
		}

		val := matches[i]
		fields[name] = val

		if name == p.TimeField && p.TimeFormat != "" {
			// Try to parse time
			// Note: Time format must match Go's reference time layout
			parsedTime, err := time.Parse(p.TimeFormat, val)
			if err != nil {
				parseErr = fmt.Errorf("failed to parse timestamp '%s' with format '%s': %w", val, p.TimeFormat, err)
			} else {
				timestamp = parsedTime
			}
		}
	}

	if parseErr != nil {
		return nil, parseErr
	}

	entry := &LogEntry{
		Timestamp: timestamp,
		Fields:    fields,
		Raw:       line,
	}

	// Extract standard fields if available
	if lvl, ok := fields["level"].(string); ok {
		entry.Level = lvl
	} else if lvl, ok := fields["severity"].(string); ok {
		entry.Level = lvl
	}

	if msg, ok := fields["message"].(string); ok {
		entry.Message = msg
	} else if msg, ok := fields["msg"].(string); ok {
		entry.Message = msg
	} else if req, ok := fields["request"].(string); ok {
		// Fallback for access logs where request line is often the main message
		entry.Message = req
	}

	return entry, nil
}
