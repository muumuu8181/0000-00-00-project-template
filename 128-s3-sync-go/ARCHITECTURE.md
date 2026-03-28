# Architecture

## Overview

The `s3-sync` tool is designed to synchronize directories between a local filesystem and an S3-compatible object store. It aims for robustness, testability, and clarity by decoupling the storage mechanism from the synchronization logic.

## key Components

### 1. Storage Interface (`internal/storage`)

To support both local filesystems and S3 (and potentially others in the future), we define a `Storage` interface:

```go
type Storage interface {
    // ListFiles returns a map of file paths to their metadata (size, hash, modtime)
    ListFiles(ctx context.Context, prefix string) (map[string]FileEntry, error)

    // Upload uploads a file from a reader to the storage
    Upload(ctx context.Context, path string, body io.Reader) error

    // Download downloads a file from storage to a writer
    Download(ctx context.Context, path string, dest io.Writer) error

    // Delete removes a file from storage
    Delete(ctx context.Context, path string) error
}
```

This abstraction allows:
- **Testability:** We can mock S3 using an in-memory or local-filesystem implementation.
- **Flexibility:** The synchronization logic doesn't care if it's syncing S3<->S3, Local<->Local, or Local<->S3.

### 2. Sync Engine (`internal/sync`)

The `SyncEngine` is responsible for:
1.  **Discovery:** Listing files from Source and Destination storage backends.
2.  **Filtering:** Applying Include/Exclude patterns.
3.  **Diffing:** Comparing files based on Size and MD5 Checksum.
4.  **Planning:** Determining which files need to be Transferred (Source -> Dest) or Deleted (from Dest).
5.  **Execution:** Performing the planned actions, respecting Dry-Run and Delete-Extra flags.

#### Sync Flow
1.  `ListFiles(source)` -> `sourceEntries`
2.  `ListFiles(dest)` -> `destEntries`
3.  Filter `sourceEntries` and `destEntries` using patterns.
4.  Iterate through `sourceEntries`:
    *   If not in `destEntries` -> **Add to Upload List**.
    *   If in `destEntries` but size/hash differs -> **Add to Upload List**.
5.  (If `--delete` is active) Iterate through `destEntries`:
    *   If not in `sourceEntries` -> **Add to Delete List**.
6.  Execute actions (parallel workers or sequential).

### 3. CLI (`cmd`)

Built with `cobra`, the CLI handles:
-   Argument parsing.
-   Configuration loading (Environment variables, Flags).
-   Initializing the appropriate `Storage` backends (S3 or Local) based on the URI (e.g., `s3://bucket/path` vs `./local/path`).
-   Invoking the `SyncEngine`.

## Design Decisions

*   **Checksums:** We use MD5 for verification as it is the standard ETag for non-multipart S3 uploads. For large files, we might rely on size + modtime if MD5 is too expensive, but the current requirement specifies checksum verification.
*   **State:** The tool is stateless; it relies on listing the current state of both endpoints.
*   **Concurrency:** Go routines can be used for parallel transfers to improve performance.
