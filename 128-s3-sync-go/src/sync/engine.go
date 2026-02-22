package sync

import (
	"context"
	"fmt"
	"io"

	"128-s3-sync-go/src/storage"
)

// Options holds configuration for the synchronization engine.
type Options struct {
	Delete   bool
	DryRun   bool
	Includes []string
	Excludes []string
}

// Engine orchestrates the synchronization process.
type Engine struct {
	source  storage.Storage
	dest    storage.Storage
	options Options
	out     io.Writer
}

// NewEngine creates a new Engine instance.
func NewEngine(source, dest storage.Storage, options Options, out io.Writer) *Engine {
	return &Engine{
		source:  source,
		dest:    dest,
		options: options,
		out:     out,
	}
}

// Run executes the synchronization process.
func (e *Engine) Run(ctx context.Context) error {
	// List Source
	fmt.Fprintln(e.out, "Listing source files...")
	srcFiles, err := e.source.ListFiles(ctx)
	if err != nil {
		return fmt.Errorf("failed to list source files: %w", err)
	}

	// List Dest
	fmt.Fprintln(e.out, "Listing destination files...")
	dstFiles, err := e.dest.ListFiles(ctx)
	if err != nil {
		return fmt.Errorf("failed to list destination files: %w", err)
	}

	// Filter
	srcFiles, err = Filter(srcFiles, e.options.Includes, e.options.Excludes)
	if err != nil {
		return fmt.Errorf("failed to filter source files: %w", err)
	}
	dstFiles, err = Filter(dstFiles, e.options.Includes, e.options.Excludes)
	if err != nil {
		return fmt.Errorf("failed to filter destination files: %w", err)
	}

	// Diff
	actions := Diff(srcFiles, dstFiles, e.options.Delete)
	if len(actions) == 0 {
		fmt.Fprintln(e.out, "Everything is up-to-date.")
		return nil
	}

	fmt.Fprintf(e.out, "Found %d actions to perform.\n", len(actions))

	// Execute
	for i, action := range actions {
		// Handle context cancellation
		select {
		case <-ctx.Done():
			return ctx.Err()
		default:
		}

		if e.options.DryRun {
			fmt.Fprintf(e.out, "[DRY-RUN] %s %s (%s)\n", action.Type, action.Path, action.Reason)
			continue
		}

		fmt.Fprintf(e.out, "[%d/%d] %s %s (%s)\n", i+1, len(actions), action.Type, action.Path, action.Reason)

		switch action.Type {
		case ActionUpload:
			if err := e.performUpload(ctx, action.Path); err != nil {
				return fmt.Errorf("failed to upload %s: %w", action.Path, err)
			}

		case ActionDelete:
			if err := e.dest.Delete(ctx, action.Path); err != nil {
				return fmt.Errorf("failed to delete %s: %w", action.Path, err)
			}
		}
	}

	fmt.Fprintln(e.out, "Sync complete.")
	return nil
}

// performUpload handles the streaming transfer from source to destination.
func (e *Engine) performUpload(ctx context.Context, path string) error {
	pr, pw := io.Pipe()
	errChan := make(chan error, 1)

	go func() {
		defer pw.Close()
		if err := e.source.Download(ctx, path, pw); err != nil {
			errChan <- err
		}
		close(errChan)
	}()

	// Ensure the reader is closed if the upload fails or completes,
	// unblocking the writer (Download) if it's still running.
	defer pr.Close()

	if err := e.dest.Upload(ctx, path, pr); err != nil {
		// Check if download failed first, as that might be the root cause
		if dlErr := <-errChan; dlErr != nil {
			return fmt.Errorf("download error: %v, upload error: %w", dlErr, err)
		}
		return fmt.Errorf("upload error: %w", err)
	}

	// Ensure download finished without error
	if err := <-errChan; err != nil {
		return fmt.Errorf("download error: %w", err)
	}

	return nil
}
