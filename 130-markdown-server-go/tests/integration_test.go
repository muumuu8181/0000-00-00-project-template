package tests

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/jules/markdown-server/src/server"
)

func TestIntegration(t *testing.T) {
	// Setup
	tempDir, err := os.MkdirTemp("", "integration_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tempDir)

	// Create files
	if err := os.WriteFile(filepath.Join(tempDir, "index.md"), []byte("# Welcome"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(tempDir, "page.md"), []byte("# Page\nContent"), 0644); err != nil {
		t.Fatal(err)
	}

	// Start server
	port := "50051" // Use a high port to avoid conflict
	s, err := server.New(tempDir, port)
	if err != nil {
		t.Fatal(err)
	}

	go func() {
		if err := s.Start(); err != nil {
			// t.Logf("Server stopped: %v", err)
		}
	}()

	// Wait for server
	baseURL := "http://localhost:" + port
	ready := false
	for i := 0; i < 50; i++ {
		resp, err := http.Get(baseURL)
		if err == nil {
			resp.Body.Close()
			ready = true
			break
		}
		time.Sleep(100 * time.Millisecond)
	}
	if !ready {
		t.Fatal("Server failed to start")
	}

	// Test Index
	resp, err := http.Get(baseURL)
	if err != nil {
		t.Fatal(err)
	}
	body, _ := io.ReadAll(resp.Body)
	resp.Body.Close()
	if !strings.Contains(string(body), "Welcome") {
		t.Errorf("Index content missing 'Welcome', got:\n%s", body)
	}

	// Test Page
	resp, err = http.Get(baseURL + "/page.md")
	if err != nil {
		t.Fatal(err)
	}
	body, _ = io.ReadAll(resp.Body)
	resp.Body.Close()
	if !strings.Contains(string(body), "Page") {
		t.Errorf("Page content missing 'Page', got:\n%s", body)
	}

	// Test Search
	resp, err = http.Get(baseURL + "/search?q=Content")
	if err != nil {
		t.Fatal(err)
	}
	body, _ = io.ReadAll(resp.Body)
	resp.Body.Close()
	if !strings.Contains(string(body), "page.md") {
		t.Errorf("Search results missing 'page.md', got:\n%s", body)
	}
}
