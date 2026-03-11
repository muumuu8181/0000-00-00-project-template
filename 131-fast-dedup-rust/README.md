# Fast Dedup Rust

## Overview
`fast-dedup-rust` is a high-performance file deduplication library and CLI tool written in Rust. It utilizes `xxHash3` (a very fast non-cryptographic hash algorithm) and SIMD instructions (via `xxhash-rust`) for rapid hashing, and `rayon` for parallel processing. The primary goal is to quickly identify duplicate files within a directory tree to reclaim storage space.

## Installation

### Prerequisites
- Rust (latest stable)
- Cargo

### Build from Source
```bash
git clone <repository-url>
cd 131-fast-dedup-rust
cargo build --release
```
The binary will be located at `target/release/fast-dedup`.

## Usage

### CLI
```bash
# Run directly with cargo
cargo run --release -- <directory>

# Or run the binary
./target/release/fast-dedup <directory>
```

### Library
Add to your `Cargo.toml`:
```toml
[dependencies]
fast-dedup = { path = "path/to/131-fast-dedup-rust" }
```

```rust
use fast_dedup::find_duplicates;
use std::path::Path;

fn main() {
    let duplicates = find_duplicates(Path::new(".")).unwrap();
    for group in duplicates {
        println!("Found duplicate group with hash: {:x}", group.hash);
    }
}
```

## Examples

### Finding duplicates in the current directory
```bash
cargo run --release -- .
```

**Output Example:**
```
Duplicate Group (Hash: a1b2c3d4e5f60708, Size: 1024 bytes):
  ./file1.txt
  ./subdir/copy_of_file1.txt

Summary:
  Found 1 groups of duplicates.
  Total wasted space: 1024 bytes.
```

## Configuration
Currently, the tool accepts a single argument: the directory to scan.
Future versions may support:
- Minimum file size filter
- Output format (JSON, CSV)
- Delete/Link actions

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design and decision-making process.

## License
MIT
