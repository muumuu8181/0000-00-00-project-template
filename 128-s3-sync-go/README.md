# s3-sync

A command-line tool to synchronize local directories with S3-compatible storage.

## Overview

`s3-sync` provides a robust way to synchronize files between a local directory and an S3 bucket (or two local directories, useful for testing).

Features:
- **Bidirectional Sync:** Sync local-to-S3 or S3-to-local (or even local-to-local).
- **Checksum Verification:** Verifies file integrity using MD5 hashes.
- **Delete Extra:** Option to remove files from the destination that are not present in the source.
- **Dry Run:** Preview the changes before executing them.
- **Filtering:** Use `--include` and `--exclude` glob patterns.
- **Progress Reporting:** Shows the number of files transferred/deleted.

## Installation

### From Source
Requires Go 1.21+.

```bash
git clone https://github.com/your-repo/128-s3-sync-go.git
cd 128-s3-sync-go
make build
# Binary will be in bin/s3-sync
```

## Usage

```bash
s3-sync [flags] <source> <destination>
```

### Arguments

*   `<source>`: The source directory or S3 path (e.g., `./data` or `s3://bucket/prefix`).
*   `<destination>`: The destination directory or S3 path.

### Flags

*   `--dry-run`: Show what would be done without making any changes.
*   `--delete`: Delete files in destination that are not in source.
*   `--include <pattern>`: Include files matching the glob pattern (e.g., `*.txt`).
*   `--exclude <pattern>`: Exclude files matching the glob pattern (e.g., `*.tmp`).
*   `--region <region>`: AWS Region (default: `us-east-1`).
*   `--bucket <bucket>`: S3 Bucket name (if not using s3:// URI).

## Examples

### 1. Local to S3 Sync (Upload)
Sync files from `./local-dir` to `s3://my-bucket/backup`.

```bash
./bin/s3-sync ./local-dir s3://my-bucket/backup
```

### 2. S3 to Local Sync (Download)
Sync files from `s3://my-bucket/data` to `./local-data`.

```bash
./bin/s3-sync s3://my-bucket/data ./local-data
```

### 3. Sync with Delete and Dry Run
Delete files in S3 that are no longer local, preview changes first.

```bash
./bin/s3-sync ./local-dir s3://my-bucket/backup --delete --dry-run
```

### 4. Sync only specific files
Sync only `.jpg` files.

```bash
./bin/s3-sync ./images s3://my-bucket/images --include "*.jpg"
```

## Configuration

You can configure AWS credentials via environment variables or a `.env` file in the current directory.

| Variable | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWS Access Key ID |
| `AWS_SECRET_ACCESS_KEY` | AWS Secret Access Key |
| `AWS_REGION` | AWS Region (default: us-east-1) |
| `S3_ENDPOINT` | Custom S3 Endpoint (for MinIO/LocalStack) |

Example `.env`:
```bash
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=secret...
AWS_REGION=us-west-2
```

## Architecture

This tool uses a modular design:
1.  **Storage Interface**: Abstracts file operations for Local and S3 backends.
2.  **Sync Engine**: Compares file lists based on size and MD5 checksums to determine necessary actions.
3.  **CLI**: Provides a user-friendly interface using `cobra`.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.
