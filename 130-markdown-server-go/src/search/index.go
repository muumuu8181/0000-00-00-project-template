package search

import (
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"unicode"
)

// Indexer holds the inverted index.
type Indexer struct {
	mu sync.RWMutex
	// word -> []filePaths
	index map[string][]string
	// filePath -> content
	files map[string]string
}

// NewIndexer creates a new Indexer.
func NewIndexer() *Indexer {
	return &Indexer{
		index: make(map[string][]string),
		files: make(map[string]string),
	}
}

// IndexDir walks the directory and indexes markdown files.
func (i *Indexer) IndexDir(root string) error {
	i.mu.Lock()
	defer i.mu.Unlock()

	// Reset index
	i.index = make(map[string][]string)
	i.files = make(map[string]string)

	return filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			if strings.HasPrefix(d.Name(), ".") && d.Name() != "." {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(strings.ToLower(d.Name()), ".md") {
			return nil
		}

		content, err := os.ReadFile(path)
		if err != nil {
			return err
		}

		relPath, err := filepath.Rel(root, path)
		if err != nil {
			relPath = path
		}
		// Normalize path separators
		relPath = filepath.ToSlash(relPath)

		i.indexFile(relPath, string(content))
		return nil
	})
}

// indexFile indexes a single file content.
// Caller must hold lock.
func (i *Indexer) indexFile(path, content string) {
	words := tokenize(content)
	seen := make(map[string]bool)

	i.files[path] = content

	for _, w := range words {
		if seen[w] {
			continue
		}
		seen[w] = true
		i.index[w] = append(i.index[w], path)
	}
}

// tokenize splits text into words.
func tokenize(text string) []string {
	f := func(c rune) bool {
		return !unicode.IsLetter(c) && !unicode.IsNumber(c)
	}
	return strings.FieldsFunc(strings.ToLower(text), f)
}
