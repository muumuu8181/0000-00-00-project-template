package sync

import (
	"bytes"
	"context"
	"io"
	"testing"
	"time"

	"128-s3-sync-go/src/model"
)

// MockStorage implements Storage for testing.
type MockStorage struct {
	files map[string]model.FileEntry
	root  string
}

func NewMockStorage(root string) *MockStorage {
	return &MockStorage{
		files: make(map[string]model.FileEntry),
		root:  root,
	}
}

func (m *MockStorage) Root() string {
	return m.root
}

func (m *MockStorage) ListFiles(ctx context.Context) (map[string]model.FileEntry, error) {
	// Return copy to simulate real listing
	copied := make(map[string]model.FileEntry)
	for k, v := range m.files {
		copied[k] = v
	}
	return copied, nil
}

func (m *MockStorage) Upload(ctx context.Context, path string, body io.Reader) error {
	content, _ := io.ReadAll(body)
	m.files[path] = model.FileEntry{
		Path:    path,
		Size:    int64(len(content)),
		Hash:    "mock-hash", // simplified
		ModTime: time.Now(),
	}
	return nil
}

func (m *MockStorage) Download(ctx context.Context, path string, dest io.Writer) error {
	// write dummy content based on size
	entry, ok := m.files[path]
	if !ok {
		return io.EOF // or file not found
	}
	// simplified: just write X bytes
	dest.Write(bytes.Repeat([]byte("a"), int(entry.Size)))
	return nil
}

func (m *MockStorage) Delete(ctx context.Context, path string) error {
	delete(m.files, path)
	return nil
}

func TestSyncEngine_Upload(t *testing.T) {
	src := NewMockStorage("src")
	dst := NewMockStorage("dst")

	// Setup source
	src.files["file1.txt"] = model.FileEntry{Path: "file1.txt", Size: 10, Hash: "abc", ModTime: time.Now()}

	out := new(bytes.Buffer)
	engine := NewEngine(src, dst, Options{}, out)

	if err := engine.Run(context.Background()); err != nil {
		t.Fatalf("Run failed: %v", err)
	}

	// Verify dst has file
	if _, ok := dst.files["file1.txt"]; !ok {
		t.Error("file1.txt not uploaded to dest")
	}
}

func TestSyncEngine_Delete(t *testing.T) {
	src := NewMockStorage("src")
	dst := NewMockStorage("dst")

	// Setup dest (extra file)
	dst.files["extra.txt"] = model.FileEntry{Path: "extra.txt", Size: 10, Hash: "abc", ModTime: time.Now()}

	out := new(bytes.Buffer)
	engine := NewEngine(src, dst, Options{Delete: true}, out)

	if err := engine.Run(context.Background()); err != nil {
		t.Fatalf("Run failed: %v", err)
	}

	// Verify dst empty
	if _, ok := dst.files["extra.txt"]; ok {
		t.Error("extra.txt not deleted from dest")
	}
}

func TestSyncEngine_Filter(t *testing.T) {
	src := NewMockStorage("src")
	dst := NewMockStorage("dst")

	src.files["file.txt"] = model.FileEntry{Path: "file.txt", Size: 10, Hash: "abc"}
	src.files["file.log"] = model.FileEntry{Path: "file.log", Size: 10, Hash: "abc"}

	out := new(bytes.Buffer)
	// Exclude *.log
	engine := NewEngine(src, dst, Options{Excludes: []string{"*.log"}}, out)

	if err := engine.Run(context.Background()); err != nil {
		t.Fatalf("Run failed: %v", err)
	}

	if _, ok := dst.files["file.txt"]; !ok {
		t.Error("file.txt should be uploaded")
	}
	if _, ok := dst.files["file.log"]; ok {
		t.Error("file.log should be excluded")
	}
}

func TestFilterLogic(t *testing.T) {
	files := map[string]model.FileEntry{
		"a.txt":       {},
		"b.log":       {},
		"dir/c.txt":   {},
		"dir/d.log":   {},
		"dir/sub/e.x": {},
	}

	// Test Include *.txt (recursive by default due to no slash logic)
	filtered, err := Filter(files, []string{"*.txt"}, nil)
	if err != nil {
		t.Fatal(err)
	}
	if len(filtered) != 2 { // a.txt, dir/c.txt
		t.Errorf("Expected 2 txt files, got %d", len(filtered))
	}

	// Test Exclude *.log
	filtered, err = Filter(files, nil, []string{"*.log"})
	if err != nil {
		t.Fatal(err)
	}
	if len(filtered) != 3 { // a.txt, dir/c.txt, dir/sub/e.x
		t.Errorf("Expected 3 non-log files, got %d", len(filtered))
	}

	// Test Path specific
	filtered, err = Filter(files, []string{"dir/*.txt"}, nil) // contains slash, matches full path
	if err != nil {
		t.Fatal(err)
	}
	if len(filtered) != 1 { // dir/c.txt
		t.Errorf("Expected 1 dir/txt file, got %d", len(filtered))
	}
}
