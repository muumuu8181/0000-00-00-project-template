# Architecture: Byte Inspector

## Overview
This tool is a modular CLI application built in Rust for inspecting and analyzing binary files. It provides hexdumps, file format detection, entropy calculation, and byte frequency histograms.

## Component Diagram

```ascii
[ User ] -> [ CLI Arguments (clap) ] -> [ Application Logic ]
                                              |
                                              v
           +----------------------------------+----------------------------------+
           |                                  |                                  |
    [ File Reader ]                    [ Analysis Engine ]               [ Format Detector ]
    (memmap2 / buffered)               - Entropy Calc                    (magic bytes / infer)
                                       - Histogram Calc
                                              |
                                              v
                                      [ Output Formatter ]
                                      (colored / ascii charts)
                                              |
                                              v
                                         [ Terminal ]
```

## Core Modules

### 1. `src/main.rs` (Entry Point)
- Handles command-line argument parsing using `clap`.
- Delegates execution to the appropriate subcommand or default analysis flow.
- Manages top-level error reporting via `anyhow`.

### 2. `src/analyzer.rs` (Analysis Logic)
- Contains the `AnalysisResult` struct.
- Calculates Shannon entropy: $H(X) = - \sum p(x) \log_2 p(x)$
- Computes byte frequency distribution (histogram).

### 3. `src/formatter.rs` (Presentation Layer)
- Responsible for all terminal output.
- Implements `hexdump` view (Offset | Hex | ASCII).
- Draws ASCII bar charts for byte frequency.
- Uses `colored` crate for syntax highlighting (e.g., distinct colors for null bytes, printable chars, control chars).

### 4. `src/file_utils.rs` (File Handling)
- Wrapper around `memmap2` for efficient file reading.
- Handles file type detection using the `infer` crate.

## Data Flow
1. **Input**: User provides a file path and optional flags (e.g., `--entropy`).
2. **Reading**: The file is memory-mapped (for performance on large files) or read in chunks.
3. **Processing**:
    - If `hexdump` is requested, the file is iterated byte-by-byte and printed formatted.
    - If `analysis` is requested, the entire file (or a sample) is scanned to compute statistics.
4. **Output**: Results are printed to `stdout` with color coding.

## Design Decisions
- **`memmap2`**: Used for zero-copy access to file contents, critical for performance on large binaries.
- **`anyhow`**: Simplifies error handling in the application layer.
- **`clap`**: chosen for its robust argument parsing and automatic help generation.
- **Separation of Concerns**: Analysis logic is decoupled from presentation logic to facilitate testing.
