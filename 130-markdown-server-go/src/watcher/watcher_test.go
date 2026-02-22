package watcher

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestWatcher(t *testing.T) {
	tempDir, err := os.MkdirTemp("", "watcher_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tempDir)

	w, err := New()
	if err != nil {
		t.Fatal(err)
	}
	defer w.Close()

	if err := w.Watch(tempDir); err != nil {
		t.Fatal(err)
	}

	// Wait for watcher to start
	time.Sleep(100 * time.Millisecond)

	// Create file
	filePath := filepath.Join(tempDir, "test.md")
	if err := os.WriteFile(filePath, []byte("test"), 0644); err != nil {
		t.Fatal(err)
	}

	select {
	case event := <-w.Events:
		if filepath.Base(event) != "test.md" {
			t.Errorf("Expected event for %s, got %s", filePath, event)
		}
	case <-time.After(2 * time.Second):
		t.Error("Timeout waiting for file creation event")
	}

	// Modify file
	if err := os.WriteFile(filePath, []byte("modified"), 0644); err != nil {
		t.Fatal(err)
	}

	select {
	case event := <-w.Events:
		if filepath.Base(event) != "test.md" {
			t.Errorf("Expected event for %s, got %s", filePath, event)
		}
	case <-time.After(2 * time.Second):
		t.Error("Timeout waiting for file modification event")
	}
}
