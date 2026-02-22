package stats

import (
	"fmt"
	"time"

	"github.com/go-git/go-git/v5"
	"github.com/go-git/go-git/v5/plumbing/object"
)

// Analyze processes a git repository at the given path
func Analyze(repoPath string, since, until time.Time) (*Stats, error) {
	repo, err := git.PlainOpen(repoPath)
	if err != nil {
		return nil, fmt.Errorf("failed to open repo at %s: %w", repoPath, err)
	}
	return AnalyzeRepository(repo, since, until)
}

// AnalyzeRepository processes a git repository object and returns statistics
func AnalyzeRepository(repo *git.Repository, since, until time.Time) (*Stats, error) {
	// Get the HEAD reference
	ref, err := repo.Head()
	if err != nil {
		return nil, fmt.Errorf("failed to get HEAD: %w", err)
	}

	// Retrieve the commit history
	cIter, err := repo.Log(&git.LogOptions{From: ref.Hash()})
	if err != nil {
		return nil, fmt.Errorf("failed to get log: %w", err)
	}

	stats := NewStats()

	// Iterate over the commits
	err = cIter.ForEach(func(c *object.Commit) error {
		// Filter by date
		// Note: c.Author.When is time.Time
		if !since.IsZero() && c.Author.When.Before(since) {
			return nil
		}
		if !until.IsZero() && c.Author.When.After(until) {
			return nil
		}

		// Update Author Stats
		dateStr := c.Author.When.Format("2006-01-02")
		authorName := c.Author.Name

		if stats.Authors[authorName] == nil {
			stats.Authors[authorName] = &AuthorActivity{
				Author:       authorName,
				DailyCommits: make(map[string]int),
			}
		}
		stats.Authors[authorName].TotalCommits++
		stats.Authors[authorName].DailyCommits[dateStr]++

		// Calculate Diff Stats (File Churn & Lines)
		// Get the tree for the current commit
		currentTree, err := c.Tree()
		if err != nil {
			return fmt.Errorf("failed to get commit tree: %w", err)
		}

		var parentTree *object.Tree
		if c.NumParents() > 0 {
			// Get the first parent
			parent, err := c.Parent(0)
			if err != nil {
				return fmt.Errorf("failed to get parent commit: %w", err)
			}
			parentTree, err = parent.Tree()
			if err != nil {
				return fmt.Errorf("failed to get parent tree: %w", err)
			}
		}

		changes, err := object.DiffTree(parentTree, currentTree)
		if err != nil {
			return fmt.Errorf("failed to diff trees: %w", err)
		}

		patch, err := changes.Patch()
		if err != nil {
			return fmt.Errorf("failed to generate patch: %w", err)
		}

		fileStats := patch.Stats()

		dailyLines := stats.ActivityHistory[dateStr]
		if dailyLines == nil {
			dailyLines = &DailyLines{Date: dateStr}
			stats.ActivityHistory[dateStr] = dailyLines
		}

		for _, fs := range fileStats {
			if stats.Files[fs.Name] == nil {
				stats.Files[fs.Name] = &FileStats{Path: fs.Name}
			}
			stats.Files[fs.Name].Changes++
			stats.Files[fs.Name].Added += fs.Addition
			stats.Files[fs.Name].Deleted += fs.Deletion

			dailyLines.Added += fs.Addition
			dailyLines.Deleted += fs.Deletion
		}

		return nil
	})

	if err != nil {
		return nil, fmt.Errorf("error iterating commits: %w", err)
	}

	return stats, nil
}
