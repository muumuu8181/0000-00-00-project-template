package local

import (
	"context"
	"crypto/md5"
	"encoding/hex"
	"fmt"
	"io"
	"os"
	"path/filepath"

	"128-s3-sync-go/src/model"
)

// LocalStorage implements the Storage interface for the local filesystem.
type LocalStorage struct {
	root string
}

// New creates a new LocalStorage instance.
func New(root string) (*LocalStorage, error) {
	abs, err := filepath.Abs(root)
	if err != nil {
		return nil, fmt.Errorf("failed to get absolute path: %w", err)
	}
	return &LocalStorage{root: abs}, nil
}

// Root returns the root path of this storage.
func (s *LocalStorage) Root() string {
	return s.root
}

// ListFiles walks the directory and returns a map of files with their metadata.
func (s *LocalStorage) ListFiles(ctx context.Context) (map[string]model.FileEntry, error) {
	files := make(map[string]model.FileEntry)

	err := filepath.Walk(s.root, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		if info.IsDir() {
			return nil
		}

		select {
		case <-ctx.Done():
			return ctx.Err()
		default:
		}

		relPath, err := filepath.Rel(s.root, path)
		if err != nil {
			return err
		}
		// Normalize path to use forward slashes for cross-platform compatibility
		relPath = filepath.ToSlash(relPath)

		// Calculate MD5
		hash, err := calculateMD5(path)
		if err != nil {
			return fmt.Errorf("failed to calculate md5 for %s: %w", path, err)
		}

		files[relPath] = model.FileEntry{
			Path:    relPath,
			Size:    info.Size(),
			Hash:    hash,
			ModTime: info.ModTime(),
		}
		return nil
	})

	if err != nil {
		return nil, err
	}

	return files, nil
}

// Upload writes the content from the reader to the file at the given path.
func (s *LocalStorage) Upload(ctx context.Context, path string, body io.Reader) error {
	fullPath := filepath.Join(s.root, filepath.FromSlash(path))

	// Ensure directory exists
	if err := os.MkdirAll(filepath.Dir(fullPath), 0755); err != nil {
		return fmt.Errorf("failed to create directory: %w", err)
	}

	// Create file
	f, err := os.Create(fullPath)
	if err != nil {
		return fmt.Errorf("failed to create file: %w", err)
	}
	defer f.Close()

	if _, err := io.Copy(f, body); err != nil {
		return fmt.Errorf("failed to write file content: %w", err)
	}

	return nil
}

// Download reads the file content and writes it to the destination writer.
func (s *LocalStorage) Download(ctx context.Context, path string, dest io.Writer) error {
	fullPath := filepath.Join(s.root, filepath.FromSlash(path))

	f, err := os.Open(fullPath)
	if err != nil {
		return fmt.Errorf("failed to open file: %w", err)
	}
	defer f.Close()

	if _, err := io.Copy(dest, f); err != nil {
		return fmt.Errorf("failed to read file content: %w", err)
	}

	return nil
}

// Delete removes the file at the given path.
func (s *LocalStorage) Delete(ctx context.Context, path string) error {
	fullPath := filepath.Join(s.root, filepath.FromSlash(path))
	if err := os.Remove(fullPath); err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return fmt.Errorf("failed to remove file: %w", err)
	}
	return nil
}

// calculateMD5 computes the MD5 hash of a file.
func calculateMD5(path string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()

	h := md5.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}

	return hex.EncodeToString(h.Sum(nil)), nil
}
