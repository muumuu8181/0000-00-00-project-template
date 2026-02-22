package tailer

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestTailer(t *testing.T) {
	// Create temp dir
	tmpDir, err := os.MkdirTemp("", "tailer_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	logFile := filepath.Join(tmpDir, "test.log")

	// Initialize tailer
	tail, err := NewTailer(logFile)
	if err != nil {
		t.Fatal(err)
	}

	// Start tailing (file doesn't exist yet)
	if err := tail.Start(); err != nil {
		t.Fatal(err)
	}
	defer tail.Stop()

	// 1. Create file and write line
	f, err := os.Create(logFile)
	if err != nil {
		t.Fatal(err)
	}
	_, err = f.WriteString("line1\n")
	if err != nil {
		t.Fatal(err)
	}
	f.Close()

	// Wait for line
	select {
	case line := <-tail.Lines:
		if line != "line1\n" {
			t.Errorf("Expected 'line1\\n', got '%s'", line)
		}
	case err := <-tail.Errors:
		t.Fatalf("Unexpected error: %v", err)
	case <-time.After(5 * time.Second):
		t.Fatal("Timeout waiting for line1")
	}

	// 2. Append to file
	f, err = os.OpenFile(logFile, os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		t.Fatal(err)
	}
	_, err = f.WriteString("line2\n")
	if err != nil {
		t.Fatal(err)
	}
	f.Close()

	select {
	case line := <-tail.Lines:
		if line != "line2\n" {
			t.Errorf("Expected 'line2\\n', got '%s'", line)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("Timeout waiting for line2")
	}

    // 3. Partial write
    f, err = os.OpenFile(logFile, os.O_APPEND|os.O_WRONLY, 0644)
    if err != nil {
        t.Fatal(err)
    }
    _, err = f.WriteString("line3_part")
    if err != nil {
        t.Fatal(err)
    }
    f.Close()

    // Should NOT receive line yet
    select {
    case line := <-tail.Lines:
        t.Errorf("Should not receive partial line, got: %s", line)
    case <-time.After(500 * time.Millisecond):
        // Good
    }

    // Finish line
    f, err = os.OpenFile(logFile, os.O_APPEND|os.O_WRONLY, 0644)
    if err != nil {
        t.Fatal(err)
    }
    _, err = f.WriteString("ial\n")
    if err != nil {
        t.Fatal(err)
    }
    f.Close()

    select {
    case line := <-tail.Lines:
        if line != "line3_partial\n" {
            t.Errorf("Expected 'line3_partial\\n', got '%s'", line)
        }
    case <-time.After(5 * time.Second):
        t.Fatal("Timeout waiting for line3")
    }
}
