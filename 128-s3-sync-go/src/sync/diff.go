package sync

import (
	"fmt"
	"path"
	"strings"

	"128-s3-sync-go/src/model"
)

// ActionType defines the type of synchronization action.
type ActionType int

const (
	ActionUpload ActionType = iota
	ActionDelete
)

func (a ActionType) String() string {
	switch a {
	case ActionUpload:
		return "Upload"
	case ActionDelete:
		return "Delete"
	default:
		return "Unknown"
	}
}

// Action represents a single synchronization operation.
type Action struct {
	Type   ActionType
	Path   string
	Reason string
}

// Filter filters the file map based on include and exclude patterns using forward slashes.
// If a pattern contains '/', it matches against the full path.
// If it does not contain '/', it matches against the filename only.
func Filter(files map[string]model.FileEntry, includes, excludes []string) (map[string]model.FileEntry, error) {
	filtered := make(map[string]model.FileEntry)

	for p, entry := range files {
		// Default: include if no include patterns, else exclude
		included := len(includes) == 0

		// Check includes
		if len(includes) > 0 {
			for _, pattern := range includes {
				matchAgainst := p
				if !strings.Contains(pattern, "/") {
					matchAgainst = path.Base(p)
				}
				matched, err := path.Match(pattern, matchAgainst)
				if err != nil {
					return nil, fmt.Errorf("invalid include pattern %s: %w", pattern, err)
				}
				if matched {
					included = true
					break
				}
			}
		}

		// Check excludes
		if included && len(excludes) > 0 {
			for _, pattern := range excludes {
				matchAgainst := p
				if !strings.Contains(pattern, "/") {
					matchAgainst = path.Base(p)
				}
				matched, err := path.Match(pattern, matchAgainst)
				if err != nil {
					return nil, fmt.Errorf("invalid exclude pattern %s: %w", pattern, err)
				}
				if matched {
					included = false
					break
				}
			}
		}

		if included {
			filtered[p] = entry
		}
	}

	return filtered, nil
}

// Diff compares source and destination files and returns a list of actions.
func Diff(source, dest map[string]model.FileEntry, deleteExtra bool) []Action {
	var actions []Action

	// Check for uploads (new or modified)
	for p, srcEntry := range source {
		dstEntry, exists := dest[p]
		if !exists {
			actions = append(actions, Action{
				Type:   ActionUpload,
				Path:   p,
				Reason: "New file",
			})
			continue
		}

		// Compare size
		if srcEntry.Size != dstEntry.Size {
			actions = append(actions, Action{
				Type:   ActionUpload,
				Path:   p,
				Reason: fmt.Sprintf("Size mismatch: src=%d, dst=%d", srcEntry.Size, dstEntry.Size),
			})
			continue
		}

		// Compare hash
		// If either hash looks like a multipart ETag (contains '-'), skip hash check
		// because we can't easily compare local MD5 with S3 multipart ETag.
		// We rely on size check (already done above) for these files.
		if strings.Contains(srcEntry.Hash, "-") || strings.Contains(dstEntry.Hash, "-") {
			continue
		}

		if srcEntry.Hash != dstEntry.Hash {
			actions = append(actions, Action{
				Type:   ActionUpload,
				Path:   p,
				Reason: fmt.Sprintf("Hash mismatch: src=%s, dst=%s", srcEntry.Hash, dstEntry.Hash),
			})
			continue
		}
	}

	// Check for deletes
	if deleteExtra {
		for p := range dest {
			if _, exists := source[p]; !exists {
				actions = append(actions, Action{
					Type:   ActionDelete,
					Path:   p,
					Reason: "Not in source",
				})
			}
		}
	}

	return actions
}
