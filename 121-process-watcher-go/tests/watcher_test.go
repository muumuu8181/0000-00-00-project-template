package tests

import (
	"os"
	"path/filepath"
	"testing"
	"time"

	"121-process-watcher-go/src/watcher"
)

func TestWatcher_OnChange(t *testing.T) {
	tempDir := t.TempDir()
	testFile := filepath.Join(tempDir, "test.txt")

	if err := os.WriteFile(testFile, []byte("initial"), 0644); err != nil {
		t.Fatalf("Failed to create test file: %v", err)
	}

	changeCh := make(chan struct{})
	w, err := watcher.NewWatcher([]string{tempDir}, func() {
		// Use a non-blocking send or just send.
		// Since we only expect one event, blocking is fine if buffer is 0 and receiver is ready.
		// But let's be safe.
		select {
		case changeCh <- struct{}{}:
		default:
		}
	})
	if err != nil {
		t.Fatalf("Failed to create watcher: %v", err)
	}

	if err := w.Start(); err != nil {
		t.Fatalf("Failed to start watcher: %v", err)
	}
	defer w.Stop()

	// Wait for watcher to initialize and add watches
	time.Sleep(200 * time.Millisecond)

	// Modify file
	if err := os.WriteFile(testFile, []byte("modified"), 0644); err != nil {
		t.Fatalf("Failed to modify test file: %v", err)
	}

	// Wait for callback (debounce is 500ms)
	select {
	case <-changeCh:
		// Success
	case <-time.After(2 * time.Second):
		t.Fatal("Timeout waiting for watcher callback")
	}
}
