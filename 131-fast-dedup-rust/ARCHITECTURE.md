# Architecture

## Overview
The goal of this project is high-performance file deduplication. To achieve this, we employ a multi-phase filtering strategy to minimize expensive I/O and CPU operations.

## Components

```
+----------------+      +------------------+      +-------------------+
|                |      |                  |      |                   |
|  CLI / Main    +----->+  Library (lib)   +----->+  Data Structures  |
|  (User Input)  |      |  (Core Logic)    |      |  (DuplicateGroup) |
|                |      |                  |      |                   |
+----------------+      +---------+--------+      +-------------------+
                                  |
                                  v
                        +---------+---------+
                        |                   |
                        |   Parallel Engine |
                        |   (Rayon)         |
                        |                   |
                        +---------+---------+
                                  |
                                  v
                        +---------+---------+
                        |                   |
                        |   Hashing Engine  |
                        |   (xxHash3)       |
                        |                   |
                        +-------------------+
```

## Processing Flow

1.  **Traversal (I/O Bound):**
    *   The directory is traversed recursively using `walkdir`.
    *   File metadata (size) is collected immediately.
    *   Files are grouped by size.

2.  **Size Filtering (Memory Bound):**
    *   Groups containing only one file are discarded immediately.
    *   This eliminates the need to hash unique-sized files (a significant optimization).

3.  **Parallel Hashing (CPU/IO Bound):**
    *   Remaining files (potential duplicates) are processed in parallel using `rayon`.
    *   `xxHash3` (via `xxhash-rust`) is used for extremely fast hashing.
    *   Files are read using a buffered reader to handle large files efficiently without loading them entirely into memory.
    *   Any file read errors are gracefully skipped (filtered out).

4.  **Hash Grouping (Memory Bound):**
    *   Files are grouped by their computed hash.
    *   Groups with >1 file are identified as duplicates.

## Design Decisions

### 1. xxHash3 vs. SHA256
We chose `xxHash3` because it is non-cryptographic and significantly faster than SHA256, making it ideal for file deduplication where collision resistance against malicious attacks is not the primary concern, but speed is.

### 2. Rayon for Parallelism
File hashing is a mix of I/O and CPU work. `rayon` allows us to easily parallelize the hashing phase across all available CPU cores, maximizing throughput.

### 3. Size-First Filtering
Comparing hashes is expensive. Comparing file sizes is cheap (metadata only). By grouping by size first, we avoid reading and hashing the vast majority of files that have unique sizes.

### 4. Streaming I/O
To support files larger than available RAM, we use `BufReader` and stream data into the hasher, ensuring constant memory usage per thread regardless of file size.
