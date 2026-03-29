package shipper

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"log-shipper/src/config"
	"log-shipper/src/domain"
)

func TestHttpShipper(t *testing.T) {
	// Mock Server
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("Expected POST, got %s", r.Method)
		}
		var batch []*domain.LogEntry
		if err := json.NewDecoder(r.Body).Decode(&batch); err != nil {
			t.Errorf("Failed to decode: %v", err)
		}
		if len(batch) != 1 {
			t.Errorf("Expected batch size 1, got %d", len(batch))
		}
		if batch[0].Message != "test" {
			t.Errorf("Expected message 'test', got '%s'", batch[0].Message)
		}
		w.WriteHeader(http.StatusOK)
	}))
	defer server.Close()

	cfg := &config.Config{TargetURL: server.URL}
	shipper := NewHttpShipper(cfg)

	batch := []*domain.LogEntry{
		{Message: "test", Level: "INFO"},
	}

	if err := shipper.Ship(context.Background(), batch); err != nil {
		t.Fatalf("Ship failed: %v", err)
	}
}

func TestHttpShipper_Error(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer server.Close()

	cfg := &config.Config{TargetURL: server.URL}
	shipper := NewHttpShipper(cfg)

	batch := []*domain.LogEntry{{Message: "test"}}
	if err := shipper.Ship(context.Background(), batch); err == nil {
		t.Error("Expected error on 500, got nil")
	}
}

func TestFileShipper(t *testing.T) {
	tmpDir, err := os.MkdirTemp("", "shipper_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	outFile := filepath.Join(tmpDir, "output.log")
	cfg := &config.Config{OutputFile: outFile}
	shipper := NewFileShipper(cfg)

	batch := []*domain.LogEntry{
		{Message: "test1", Level: "INFO"},
		{Message: "test2", Level: "ERROR"},
	}

	if err := shipper.Ship(context.Background(), batch); err != nil {
		t.Fatalf("Ship failed: %v", err)
	}

	content, err := os.ReadFile(outFile)
	if err != nil {
		t.Fatal(err)
	}

    if len(content) == 0 {
        t.Fatal("Output file is empty")
    }
}
