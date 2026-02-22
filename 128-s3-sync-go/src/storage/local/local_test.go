package local

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestLocalStorage(t *testing.T) {
	// Create temp dir
	tmpDir, err := os.MkdirTemp("", "s3-sync-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	storage, err := New(tmpDir)
	if err != nil {
		t.Fatal(err)
	}

	ctx := context.Background()
	fileName := "test.txt"
	content := []byte("hello world")

	// Test Upload
	if err := storage.Upload(ctx, fileName, bytes.NewReader(content)); err != nil {
		t.Fatalf("Upload failed: %v", err)
	}

	// Verify file exists on disk
	fullPath := filepath.Join(tmpDir, fileName)
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		t.Fatal("File not created on disk")
	}

	// Test ListFiles
	files, err := storage.ListFiles(ctx)
	if err != nil {
		t.Fatalf("ListFiles failed: %v", err)
	}
	if len(files) != 1 {
		t.Errorf("Expected 1 file, got %d", len(files))
	}
	if entry, ok := files[fileName]; !ok {
		t.Errorf("File %s not found in list", fileName)
	} else {
		if entry.Size != int64(len(content)) {
			t.Errorf("Expected size %d, got %d", len(content), entry.Size)
		}
		// simple md5 of "hello world" is 5eb63bbbe01eeed093cb22bb8f5acdc3
		expectedHash := "5eb63bbbe01eeed093cb22bb8f5acdc3"
		if entry.Hash != expectedHash {
			t.Errorf("Expected hash %s, got %s", expectedHash, entry.Hash)
		}
	}

	// Test Download
	var buf bytes.Buffer
	if err := storage.Download(ctx, fileName, &buf); err != nil {
		t.Fatalf("Download failed: %v", err)
	}
	if !bytes.Equal(buf.Bytes(), content) {
		t.Errorf("Downloaded content mismatch")
	}

	// Test Delete
	if err := storage.Delete(ctx, fileName); err != nil {
		t.Fatalf("Delete failed: %v", err)
	}

	// Verify deletion
	files, err = storage.ListFiles(ctx)
	if err != nil {
		t.Fatalf("ListFiles after delete failed: %v", err)
	}
	if len(files) != 0 {
		t.Errorf("Expected 0 files, got %d", len(files))
	}
}

func TestListFiles_Nested(t *testing.T) {
	tmpDir, err := os.MkdirTemp("", "s3-sync-test-nested")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	storage, _ := New(tmpDir)
	ctx := context.Background()

	// Create nested structure
	os.MkdirAll(filepath.Join(tmpDir, "subdir"), 0755)
	os.WriteFile(filepath.Join(tmpDir, "subdir", "file.txt"), []byte("content"), 0644)

	files, err := storage.ListFiles(ctx)
	if err != nil {
		t.Fatal(err)
	}

	if _, ok := files["subdir/file.txt"]; !ok {
		t.Errorf("Nested file not found (checked 'subdir/file.txt')")
		// Check what keys are present
		for k := range files {
			t.Logf("Found file: %s", k)
		}
	}
}
