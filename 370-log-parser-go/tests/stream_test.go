package logparser_test

import (
	"strings"
	"testing"
	"time"

	"github.com/start-here/370-log-parser-go/src"
)

func TestStream(t *testing.T) {
	logContent := `{"timestamp": "2023-10-27T10:00:00Z", "message": "First"}
{"timestamp": "2023-10-27T10:00:01Z", "message": "Second"}
invalid json
{"timestamp": "2023-10-27T10:00:02Z", "message": "Third"}`

	reader := strings.NewReader(logContent)
	parser := logparser.NewJSONParser("timestamp", time.RFC3339)

	stream := logparser.Stream(reader, parser)

	var entries []*logparser.LogEntry
	var errors []error

	for res := range stream {
		if res.Error != nil {
			errors = append(errors, res.Error)
		} else {
			entries = append(entries, res.Entry)
		}
	}

	if len(entries) != 3 {
		t.Errorf("Expected 3 valid entries, got %d", len(entries))
	}
	if len(errors) != 1 {
		t.Errorf("Expected 1 error, got %d", len(errors))
	}
	if len(entries) > 0 && entries[0].Message != "First" {
		t.Errorf("Expected first message 'First', got '%s'", entries[0].Message)
	}
}
