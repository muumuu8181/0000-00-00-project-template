# Architecture

## Components

The application is structured into four main components:

1.  **CLI (`src.cli`)**:
    *   Handles user interaction using `click`.
    *   Displays progress and results using `rich`.
    *   Manages interactive prompts for deletion/hardlinking.
    *   Orchestrates the workflow: Scan -> Hash -> Action.

2.  **Scanner (`src.scanner`)**:
    *   **Scanning Phase**: Traverses directories recursively (`os.walk`) to identify files. Groups files by size first to avoid unnecessary hashing.
    *   **Hashing Phase**: For files with colliding sizes, computes hashes.
    *   **Concurrency**: Uses `concurrent.futures.ThreadPoolExecutor` to hash files in parallel. Threading is chosen over Multiprocessing because `hashlib` releases the GIL, making threads efficient without IPC overhead.

3.  **Hasher (`src.hasher`)**:
    *   Provides a unified interface for hashing files.
    *   Supports `SHA-256` (default, cryptographic security) and `xxhash` (fast, non-cryptographic).
    *   Reads files in chunks (64KB) to maintain low memory footprint.

4.  **Actions (`src.actions`)**:
    *   Encapsulates destructive operations: `delete_file` and `hardlink_file`.
    *   Implements "Dry Run" logic to simulate operations safely.
    *   Handles atomic replacement logic for hardlinks using temporary files.

## Data Flow

```mermaid
graph TD
    User[User] -->|Run Command| CLI
    CLI -->|Paths, Options| Scanner
    Scanner -->|File Paths| SizeFilter[Size Filter]
    SizeFilter -->|Size Groups| HashQueue[Hash Queue]
    HashQueue -->|ThreadPool| Hasher
    Hasher -->|Hashes| Deduplicator[Deduplicator]
    Deduplicator -->|Duplicate Groups| CLI
    CLI -->|Display Results| User
    CLI -->|Action (Delete/Link)| Actions
    Actions -->|Modify FS| FileSystem
```

## Design Decisions

*   **Two-Pass Scan**: We filter by size first. Only files with the exact same size are hashed. This drastically reduces I/O and CPU usage.
*   **Parallel Hashing**: Hashing is the bottleneck. Parallel execution speeds this up significantly on multi-core systems.
*   **Safe Hardlinking**: When replacing a file with a hardlink, we link to a temporary name and then rename over the target to ensure atomicity and prevent data loss if the link fails.
*   **Type Safety**: The codebase uses strict Python type hints and is validated with `mypy` in strict mode.
