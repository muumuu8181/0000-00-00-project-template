package tests

import (
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/go-git/go-git/v5"
	"github.com/go-git/go-git/v5/plumbing/object"
	"github.com/jules/126-git-stats-go/src/stats"
)

func TestIntegration(t *testing.T) {
	// Create a temporary directory
	tempDir, err := os.MkdirTemp("", "git-stats-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tempDir)

	// Initialize git repo
	repo, err := git.PlainInit(tempDir, false)
	if err != nil {
		t.Fatal(err)
	}

	w, err := repo.Worktree()
	if err != nil {
		t.Fatal(err)
	}

	// Author 1
	author1 := &object.Signature{
		Name:  "Alice",
		Email: "alice@example.com",
		When:  time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC),
	}

	// Commit 1: Add file1.txt
	err = os.WriteFile(filepath.Join(tempDir, "file1.txt"), []byte("line1\n"), 0644)
	if err != nil {
		t.Fatal(err)
	}
	_, err = w.Add("file1.txt")
	if err != nil {
		t.Fatal(err)
	}
	_, err = w.Commit("Add file1", &git.CommitOptions{Author: author1})
	if err != nil {
		t.Fatal(err)
	}

	// Author 2
	author2 := &object.Signature{
		Name:  "Bob",
		Email: "bob@example.com",
		When:  time.Date(2023, 1, 2, 10, 0, 0, 0, time.UTC),
	}

	// Commit 2: Modify file1.txt, Add file2.txt
	err = os.WriteFile(filepath.Join(tempDir, "file1.txt"), []byte("line1\nline2\n"), 0644)
	if err != nil {
		t.Fatal(err)
	}
	err = os.WriteFile(filepath.Join(tempDir, "file2.txt"), []byte("hello\n"), 0644)
	if err != nil {
		t.Fatal(err)
	}
	_, err = w.Add(".")
	if err != nil {
		t.Fatal(err)
	}
	_, err = w.Commit("Update file1, add file2", &git.CommitOptions{Author: author2})
	if err != nil {
		t.Fatal(err)
	}

	// Run Analysis
	s, err := stats.Analyze(tempDir, time.Time{}, time.Time{})
	if err != nil {
		t.Fatalf("Analyze failed: %v", err)
	}

	// Assertions
	if len(s.Authors) != 2 {
		t.Errorf("Expected 2 authors, got %d", len(s.Authors))
	}
	if s.Authors["Alice"].TotalCommits != 1 {
		t.Errorf("Expected Alice to have 1 commit")
	}
	if s.Authors["Bob"].TotalCommits != 1 {
		t.Errorf("Expected Bob to have 1 commit")
	}

	if len(s.Files) != 2 {
		t.Errorf("Expected 2 files, got %d", len(s.Files))
	}

	f1 := s.Files["file1.txt"]
	if f1 == nil {
		t.Fatalf("file1.txt not found in stats")
	}
	if f1.Changes != 2 {
		t.Errorf("Expected file1.txt to have 2 changes, got %d", f1.Changes)
	}
	if f1.Added != 2 { // line1 (commit1) + line2 (commit2)
		t.Errorf("Expected file1.txt to have 2 added lines, got %d", f1.Added)
	}

	f2 := s.Files["file2.txt"]
	if f2 == nil {
		t.Fatalf("file2.txt not found in stats")
	}
	if f2.Changes != 1 {
		t.Errorf("Expected file2.txt to have 1 change, got %d", f2.Changes)
	}
}
