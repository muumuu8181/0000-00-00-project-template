package logparser_test

import (
	"testing"
	"time"

	"github.com/start-here/370-log-parser-go/src"
)

func TestJSONParser(t *testing.T) {
	parser := logparser.NewJSONParser("time", time.RFC3339)

	t.Run("Valid JSON", func(t *testing.T) {
		line := `{"time": "2023-10-27T10:00:00Z", "level": "INFO", "message": "Test message", "custom": "value"}`
		entry, err := parser.Parse(line)
		if err != nil {
			t.Fatalf("Parse failed: %v", err)
		}
		if entry.Timestamp.IsZero() {
			t.Error("Timestamp not parsed")
		}
		if entry.Level != "INFO" {
			t.Errorf("Expected Level INFO, got %s", entry.Level)
		}
		if entry.Message != "Test message" {
			t.Errorf("Expected Message 'Test message', got '%s'", entry.Message)
		}
		if entry.Fields["custom"] != "value" {
			t.Errorf("Expected custom field 'value', got %v", entry.Fields["custom"])
		}
	})

	t.Run("Invalid JSON", func(t *testing.T) {
		line := `invalid json`
		_, err := parser.Parse(line)
		if err == nil {
			t.Error("Expected error for invalid JSON, got nil")
		}
	})

	t.Run("Missing Time Field Fallback", func(t *testing.T) {
		parser := logparser.NewJSONParser("", time.RFC3339)
		line := `{"timestamp": "2023-10-27T10:00:00Z", "message": "Test"}`
		entry, err := parser.Parse(line)
		if err != nil {
			t.Fatalf("Parse failed: %v", err)
		}
		if entry.Timestamp.IsZero() {
			t.Error("Timestamp fallback failed")
		}
	})
}

func TestRegexParser(t *testing.T) {
	pattern := `^(?P<time>\S+) (?P<level>\S+) (?P<msg>.*)$`
	parser, err := logparser.NewRegexParser(pattern, "2006-01-02", "time")
	if err != nil {
		t.Fatalf("Failed to create regex parser: %v", err)
	}

	t.Run("Valid Regex Match", func(t *testing.T) {
		line := "2023-10-27 INFO Some log message"
		entry, err := parser.Parse(line)
		if err != nil {
			t.Fatalf("Parse failed: %v", err)
		}
		expectedTime, _ := time.Parse("2006-01-02", "2023-10-27")
		if !entry.Timestamp.Equal(expectedTime) {
			t.Errorf("Expected timestamp %v, got %v", expectedTime, entry.Timestamp)
		}
		if entry.Level != "INFO" { // "level" group should map to Level field
			t.Errorf("Expected Level INFO, got %s", entry.Level)
		}
		if entry.Message != "Some log message" { // "msg" group should map to Message field
			t.Errorf("Expected Message 'Some log message', got '%s'", entry.Message)
		}
	})

	t.Run("No Match", func(t *testing.T) {
		line := "Invalid line format"
		_, err := parser.Parse(line)
		if err == nil {
			t.Error("Expected error for no match, got nil")
		}
	})
}

func TestPresets(t *testing.T) {
	t.Run("Apache Common", func(t *testing.T) {
		parser, err := logparser.NewApacheCommonParser()
		if err != nil {
			t.Fatalf("Failed to create parser: %v", err)
		}
		line := `127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326`
		entry, err := parser.Parse(line)
		if err != nil {
			t.Fatalf("Parse failed: %v", err)
		}
		if entry.Fields["remote_addr"] != "127.0.0.1" {
			t.Errorf("Expected remote_addr 127.0.0.1, got %v", entry.Fields["remote_addr"])
		}
		if entry.Fields["status"] != "200" {
			t.Errorf("Expected status 200, got %v", entry.Fields["status"])
		}
		// Timestamp check
		// 10/Oct/2000:13:55:36 -0700
		expectedTime, _ := time.Parse(logparser.CommonTimeFormat, "10/Oct/2000:13:55:36 -0700")
		if !entry.Timestamp.Equal(expectedTime) {
			t.Errorf("Expected timestamp %v, got %v", expectedTime, entry.Timestamp)
		}
	})

	t.Run("Apache Combined", func(t *testing.T) {
		parser, err := logparser.NewApacheCombinedParser()
		if err != nil {
			t.Fatalf("Failed to create parser: %v", err)
		}
		line := `127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /foo HTTP/1.1" 200 1234 "http://referer.com" "Mozilla/5.0"`
		entry, err := parser.Parse(line)
		if err != nil {
			t.Fatalf("Parse failed: %v", err)
		}
		if entry.Fields["http_user_agent"] != "Mozilla/5.0" {
			t.Errorf("Expected user agent Mozilla/5.0, got %v", entry.Fields["http_user_agent"])
		}
	})
}
