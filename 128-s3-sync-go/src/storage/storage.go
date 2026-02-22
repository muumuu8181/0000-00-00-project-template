package storage

import (
	"context"
	"io"

	"128-s3-sync-go/src/model"
)

// Storage defines the interface for interacting with a file system (local or remote).
type Storage interface {
	// ListFiles returns a map of file paths (relative to root) to their metadata.
	ListFiles(ctx context.Context) (map[string]model.FileEntry, error)

	// Upload uploads a file from a reader to the storage at the given relative path.
	Upload(ctx context.Context, path string, body io.Reader) error

	// Download downloads a file from the storage at the given relative path to the writer.
	Download(ctx context.Context, path string, dest io.Writer) error

	// Delete removes a file from the storage at the given relative path.
	Delete(ctx context.Context, path string) error

	// Root returns the root path/URI of this storage.
	Root() string
}
