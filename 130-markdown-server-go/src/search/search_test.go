package search

import (
	"os"
	"path/filepath"
	"testing"
)

func TestIndexer(t *testing.T) {
	// Setup temporary directory
	tempDir, err := os.MkdirTemp("", "search_test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tempDir)

	// Create dummy files
	files := map[string]string{
		"a.md":        "Hello World",
		"b.md":        "Hello Golang",
		"nested/c.md": "Programming in Go",
		"d.txt":       "Should be ignored",
	}

	for path, content := range files {
		fullPath := filepath.Join(tempDir, path)
		if err := os.MkdirAll(filepath.Dir(fullPath), 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(fullPath, []byte(content), 0644); err != nil {
			t.Fatal(err)
		}
	}

	indexer := NewIndexer()
	if err := indexer.IndexDir(tempDir); err != nil {
		t.Fatalf("IndexDir() error = %v", err)
	}

	tests := []struct {
		query    string
		expected []string // List of expected file paths
	}{
		{"Hello", []string{"a.md", "b.md"}},
		{"Golang", []string{"b.md"}},
		{"Go", []string{"nested/c.md"}},
		{"Programming", []string{"nested/c.md"}},
		{"World", []string{"a.md"}},
		{"ignored", []string{}},
		{"", nil},
	}

	for _, tt := range tests {
		t.Run(tt.query, func(t *testing.T) {
			results := indexer.Search(tt.query)
			if len(results) != len(tt.expected) {
				t.Errorf("Search(%q) got %d results, want %d", tt.query, len(results), len(tt.expected))
				return
			}

			found := make(map[string]bool)
			for _, r := range results {
				found[r.FilePath] = true
			}

			for _, want := range tt.expected {
				if !found[want] {
					t.Errorf("Search(%q) missing result %q", tt.query, want)
				}
			}
		})
	}
}
