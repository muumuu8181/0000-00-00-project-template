package stats

import (
	"testing"
	"time"

	"github.com/go-git/go-billy/v5/memfs"
	"github.com/go-git/go-git/v5"
	"github.com/go-git/go-git/v5/plumbing/object"
	"github.com/go-git/go-git/v5/storage/memory"
)

func TestAnalyzeRepository(t *testing.T) {
	// Create a memory repository
	fs := memfs.New()
	st := memory.NewStorage()
	r, err := git.Init(st, fs)
	if err != nil {
		t.Fatal(err)
	}

	w, err := r.Worktree()
	if err != nil {
		t.Fatal(err)
	}

	author := &object.Signature{
		Name:  "Test Author",
		Email: "test@example.com",
		When:  time.Date(2023, 10, 1, 12, 0, 0, 0, time.UTC),
	}

	// Commit 1: Add file
	file, err := fs.Create("test.txt")
	if err != nil {
		t.Fatal(err)
	}
	file.Write([]byte("line1\nline2\n"))
	file.Close()
	_, err = w.Add("test.txt")
	if err != nil {
		t.Fatal(err)
	}
	_, err = w.Commit("Initial commit", &git.CommitOptions{
		Author: author,
	})
	if err != nil {
		t.Fatal(err)
	}

	// Analyze
	stats, err := AnalyzeRepository(r, time.Time{}, time.Time{})
	if err != nil {
		t.Fatalf("Analyze failed: %v", err)
	}

	// Verify
	if len(stats.Authors) != 1 {
		t.Errorf("Expected 1 author, got %d", len(stats.Authors))
	}
	if stats.Authors["Test Author"].TotalCommits != 1 {
		t.Errorf("Expected 1 commit, got %d", stats.Authors["Test Author"].TotalCommits)
	}
	if len(stats.Files) != 1 {
		t.Errorf("Expected 1 file, got %d", len(stats.Files))
	}
	if stats.Files["test.txt"].Added != 2 {
		t.Errorf("Expected 2 added lines, got %d", stats.Files["test.txt"].Added)
	}
}
