# CSV Transformer

A high-performance CSV transformation pipeline implemented in Rust.

## 1. Overview

`csv-transformer` is a command-line utility designed for efficient manipulation of CSV files. It supports filtering rows, selecting/reordering columns, renaming headers, and joining two CSV files. Key features include:

-   **Streaming Processing**: Handles files larger than available RAM by processing records on-the-fly.
-   **Memory Efficient Joins**: Uses a HashJoin strategy where only the smaller dataset needs to fit in memory.
-   **Performance**: Built with Rust's high-performance `csv` crate and optional parallel processing with `rayon`.

## 2. Installation

### Requirements
-   Rust (latest stable version recommended)

### Build from Source
```bash
git clone <repository_url>
cd 134-csv-transformer-rust
cargo build --release
```

The binary will be located at `target/release/134-csv-transformer-rust`.

## 3. Usage

```bash
csv-transformer [COMMAND] [OPTIONS]
```

### Global Options
-   `-h, --help`: Print help information
-   `-V, --version`: Print version information

### Commands

#### `transform`
Apply a series of transformations to a CSV file.

```bash
csv-transformer transform [OPTIONS] <INPUT>
```

**Options:**
-   `-o, --output <FILE>`: Output file path (default: stdout)
-   `--select <COLS>`: Comma-separated list of columns to keep/reorder (e.g., "id,name,age")
-   `--rename <MAPPING>`: Comma-separated list of "old=new" renames (e.g., "id=user_id,name=full_name")
-   `--filter <EXPR>`: Filter rows where column equals value (e.g., "status=active")

#### `join`
Join two CSV files on a common column.

```bash
csv-transformer join [OPTIONS] <LEFT> <RIGHT>
```

**Options:**
-   `-o, --output <FILE>`: Output file path (default: stdout)
-   `--on <COL>`: Column name to join on (must exist in both files)
-   `--type <TYPE>`: Join type: `inner` (default) or `left`.

## 4. Examples

### Filtering and Renaming
Filter users with status "active", keep only "id" and "email", and rename "email" to "contact".

```bash
csv-transformer transform users.csv \
  --filter "status=active" \
  --select "id,email" \
  --rename "email=contact" \
  -o active_users.csv
```

### Joining Two Files
Join `users.csv` and `orders.csv` on the `user_id` column.

```bash
csv-transformer join users.csv orders.csv \
  --on user_id \
  --type inner \
  -o user_orders.csv
```

## 5. Configuration

Configuration is primarily handled via command-line arguments. Environment variables are currently reserved for future use (e.g., logging levels).

## 6. Architecture

The tool is built on a streaming pipeline architecture:

1.  **Reader**: efficient CSV parsing using the `csv` crate.
2.  **Transformer Pipeline**: A chain of iterators that process records one by one.
    -   `Filter`: Drops records that don't match the predicate.
    -   `Select`: Constructs new records with only requested fields.
    -   `Rename`: Modifies the header row.
3.  **Writer**: Serializes records to the output stream.
4.  **Join Engine**:
    -   Loads the right-hand file into an in-memory HashMap (HashJoin).
    -   Streams the left-hand file, probing the map for matches.

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design documentation.
