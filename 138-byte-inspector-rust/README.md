# Byte Inspector (Rust)

A powerful CLI tool for inspecting binary files, offering hexdumps, file format detection, entropy visualization, and byte frequency histograms.

## Overview

This tool provides a modern alternative to traditional hexdump utilities like `xxd`, adding advanced analysis features directly to your terminal. It helps reverse engineers, security researchers, and developers quickly understand the structure and content of binary files.

## Features

- **Hexdump View**: Detailed offset, hex, and ASCII representation.
- **File Format Detection**: Automatic identification of file types using magic bytes (via `infer` crate).
- **Entropy Visualization**: Calculate and display Shannon entropy to identify compressed or encrypted data.
- **Byte Frequency Histogram**: Visual distribution of byte values to spot patterns.
- **Colorized Output**: Syntax highlighting for better readability (can be disabled).

## Installation

### Prerequisites
- Rust (latest stable version)
- Cargo

### Building from Source

```bash
git clone <repository-url>
cd 138-byte-inspector-rust
cargo build --release
# The binary will be in target/release/byte-inspector
```

## Usage

### Basic Hexdump
Displays the file content in hex and ASCII.

```bash
cargo run -- path/to/file.bin
```

### Deep Analysis
Calculates entropy, displays histogram, and detects file type.

```bash
cargo run -- --analyze path/to/file.bin
```

### Combined View
Show both analysis and hexdump.

```bash
cargo run -- --analyze --hexdump path/to/file.bin
```

### Customization
- Disable ASCII column: `--no-ascii`
- Disable Offsets: `--no-offset`
- Disable Colors: `--no-color`

Example:
```bash
cargo run -- path/to/file.bin --no-ascii --no-offset
```

## Configuration

This tool uses command-line arguments for configuration. Run with `--help` to see all options:

```text
Usage: byte-inspector [OPTIONS] <FILE>

Arguments:
  <FILE>  Input file path

Options:
  -a, --analyze    Perform deep analysis (entropy, histogram, file type)
  -x, --hexdump    Show hexdump (default behavior unless --analyze is only used)
      --no-ascii   Hide ASCII representation in hexdump
      --no-offset  Hide offset in hexdump
      --no-color   Disable colored output
  -h, --help       Print help
  -V, --version    Print version
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.

## License

MIT License - see [LICENSE](LICENSE) for details.
