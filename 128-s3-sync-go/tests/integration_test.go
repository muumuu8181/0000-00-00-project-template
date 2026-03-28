package tests

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"testing"

	"128-s3-sync-go/src/storage/local"
	syncer "128-s3-sync-go/src/sync"
)

func TestIntegration_LocalSync(t *testing.T) {
	// Setup
	tmpDir, err := os.MkdirTemp("", "s3-sync-e2e")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	srcDir := filepath.Join(tmpDir, "src")
	dstDir := filepath.Join(tmpDir, "dst")
	if err := os.Mkdir(srcDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(dstDir, 0755); err != nil {
		t.Fatal(err)
	}

	// Create src files
	if err := os.WriteFile(filepath.Join(srcDir, "file1.txt"), []byte("content1"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(srcDir, "file2.log"), []byte("log content"), 0644); err != nil {
		t.Fatal(err)
	}

	// Create dst file (to be overwritten due to content mismatch)
	if err := os.WriteFile(filepath.Join(dstDir, "file1.txt"), []byte("old content"), 0644); err != nil {
		t.Fatal(err)
	}
	// Create dst extra file (to be deleted)
	if err := os.WriteFile(filepath.Join(dstDir, "extra.txt"), []byte("extra"), 0644); err != nil {
		t.Fatal(err)
	}

	// Init Storage
	srcStore, err := local.New(srcDir)
	if err != nil {
		t.Fatal(err)
	}
	dstStore, err := local.New(dstDir)
	if err != nil {
		t.Fatal(err)
	}

	// Init Engine
	// Options: Delete=true, Exclude="*.log"
	opts := syncer.Options{
		Delete:   true,
		Excludes: []string{"*.log"},
	}

	var out bytes.Buffer
	engine := syncer.NewEngine(srcStore, dstStore, opts, &out)

	// Run
	if err := engine.Run(context.Background()); err != nil {
		t.Fatalf("Sync failed: %v", err)
	}

	// Verify
	// file1.txt should be updated
	content, err := os.ReadFile(filepath.Join(dstDir, "file1.txt"))
	if err != nil {
		t.Fatal(err)
	}
	if string(content) != "content1" {
		t.Errorf("file1.txt content mismatch: got %s, want content1", content)
	}

	// file2.log should be excluded (not copied)
	if _, err := os.Stat(filepath.Join(dstDir, "file2.log")); !os.IsNotExist(err) {
		t.Error("file2.log should not exist in dst")
	}

	// extra.txt should be deleted
	if _, err := os.Stat(filepath.Join(dstDir, "extra.txt")); !os.IsNotExist(err) {
		t.Error("extra.txt should be deleted")
	}
}
