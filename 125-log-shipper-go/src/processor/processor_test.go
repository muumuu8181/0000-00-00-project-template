package processor

import (
	"log-shipper/src/config"
	"testing"
)

func TestProcessor(t *testing.T) {
	// Test 1: Level Filtering
	cfg := &config.Config{LogLevel: "INFO"}
	p, err := NewProcessor(cfg)
	if err != nil {
		t.Fatal(err)
	}

	// Should pass INFO
	entry := p.Process("[INFO] Hello")
	if entry == nil {
		t.Error("Expected INFO log to pass")
	}

	// Should pass ERROR
	entry = p.Process("[ERROR] Fail")
	if entry == nil {
		t.Error("Expected ERROR log to pass")
	}

	// Should block DEBUG
	entry = p.Process("[DEBUG] Debug")
	if entry != nil {
		t.Error("Expected DEBUG log to be blocked")
	}

    // Test 2: Regex Filtering
    cfg = &config.Config{
        LogLevel: "INFO",
        FilterRegex: "MATCH_ME",
    }
    p, err = NewProcessor(cfg)
    if err != nil {
        t.Fatal(err)
    }

    // Should pass MATCH_ME
    entry = p.Process("[INFO] MATCH_ME here")
    if entry == nil {
        t.Error("Expected matching regex log to pass")
    }

    // Should block no match
    entry = p.Process("[INFO] Skip me")
    if entry != nil {
        t.Error("Expected non-matching regex log to be blocked")
    }
}
