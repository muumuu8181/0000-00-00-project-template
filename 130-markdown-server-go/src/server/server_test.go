package server

import (
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestServer(t *testing.T) {
	tempDir, err := os.MkdirTemp("", "server_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tempDir)

	// Create a markdown file
	mdContent := "# Hello World\nThis is a test."
	if err := os.WriteFile(filepath.Join(tempDir, "test.md"), []byte(mdContent), 0644); err != nil {
		t.Fatal(err)
	}

	// Create an index file
	if err := os.WriteFile(filepath.Join(tempDir, "index.md"), []byte("# Index Page"), 0644); err != nil {
		t.Fatal(err)
	}

	s, err := New(tempDir, "8080")
	if err != nil {
		t.Fatal(err)
	}

	// Index must be initialized for search to work
	if err := s.Indexer.IndexDir(tempDir); err != nil {
		t.Fatal(err)
	}

	tests := []struct {
		name           string
		path           string
		wantStatusCode int
		wantContains   []string
	}{
		{
			name:           "Root Index",
			path:           "/",
			wantStatusCode: http.StatusOK,
			wantContains:   []string{"Index Page"},
		},
		{
			name:           "Markdown File",
			path:           "/test.md",
			wantStatusCode: http.StatusOK,
			wantContains:   []string{"Hello World", "<h1", "id=\"hello-world\""},
		},
		{
			name:           "Not Found",
			path:           "/nonexistent.md",
			wantStatusCode: http.StatusNotFound,
			wantContains:   nil,
		},
		{
			name:           "Search",
			path:           "/search?q=Hello",
			wantStatusCode: http.StatusOK,
			wantContains:   []string{"Search Results", "test.md"},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest("GET", tt.path, nil)
			w := httptest.NewRecorder()

			if strings.HasPrefix(tt.path, "/search") {
				s.handleSearch(w, req)
			} else {
				s.handleRequest(w, req)
			}

			res := w.Result()
			if res.StatusCode != tt.wantStatusCode {
				t.Errorf("expected status %d, got %d", tt.wantStatusCode, res.StatusCode)
			}

			if len(tt.wantContains) > 0 {
				bodyBytes, _ := io.ReadAll(res.Body)
				bodyStr := string(bodyBytes)

				for _, c := range tt.wantContains {
					if !strings.Contains(bodyStr, c) {
						t.Errorf("expected body to contain %q, got:\n%s", c, bodyStr)
					}
				}
			}
		})
	}
}
