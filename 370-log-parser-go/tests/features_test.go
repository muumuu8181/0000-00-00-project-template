package logparser_test

import (
	"strings"
	"testing"

	"github.com/start-here/370-log-parser-go/src"
)

func TestFilter(t *testing.T) {
	logContent := `{"level": "INFO", "message": "ok"}
{"level": "ERROR", "message": "fail"}
{"level": "INFO", "message": "ok2"}`

	reader := strings.NewReader(logContent)
	parser := logparser.NewJSONParser("", "")
	stream := logparser.Stream(reader, parser)

	filtered := logparser.Filter(stream, func(e *logparser.LogEntry) bool {
		return e.Level == "ERROR"
	})

	var count int
	for res := range filtered {
		if res.Error != nil {
			t.Errorf("Unexpected error: %v", res.Error)
		} else {
			if res.Entry.Level != "ERROR" {
				t.Errorf("Expected only ERROR logs, got %s", res.Entry.Level)
			}
			count++
		}
	}

	if count != 1 {
		t.Errorf("Expected 1 ERROR log, got %d", count)
	}
}

func TestAggregator(t *testing.T) {
	entry1 := &logparser.LogEntry{Level: "INFO", Fields: map[string]interface{}{"status": "200"}}
	entry2 := &logparser.LogEntry{Level: "ERROR", Fields: map[string]interface{}{"status": "500"}}
	entry3 := &logparser.LogEntry{Level: "INFO", Fields: map[string]interface{}{"status": "200"}}

	t.Run("CountAggregator", func(t *testing.T) {
		agg := logparser.NewCountAggregator()
		agg.Add(entry1)
		agg.Add(entry2)
		agg.Add(entry3)
		if count, ok := agg.Result().(int64); !ok || count != 3 {
			t.Errorf("Expected count 3, got %v", agg.Result())
		}
	})

	t.Run("FieldCountAggregator Level", func(t *testing.T) {
		agg := logparser.NewFieldCountAggregator("level")
		agg.Add(entry1)
		agg.Add(entry2)
		agg.Add(entry3)
		counts := agg.Result().(map[string]int64)
		if counts["INFO"] != 2 {
			t.Errorf("Expected INFO count 2, got %d", counts["INFO"])
		}
		if counts["ERROR"] != 1 {
			t.Errorf("Expected ERROR count 1, got %d", counts["ERROR"])
		}
	})

	t.Run("FieldCountAggregator Map Field", func(t *testing.T) {
		agg := logparser.NewFieldCountAggregator("status")
		agg.Add(entry1) // 200
		agg.Add(entry2) // 500
		agg.Add(entry3) // 200
		counts := agg.Result().(map[string]int64)
		if counts["200"] != 2 {
			t.Errorf("Expected status 200 count 2, got %d", counts["200"])
		}
	})
}
