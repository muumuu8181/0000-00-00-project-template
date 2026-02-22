# String Utils Rust

A comprehensive string utility library for Rust, providing slugification, truncation, word-wrapping, case conversion, Unicode normalization, and similarity scoring. It is `no_std` compatible and designed for robust string manipulation.

## Overview

This library solves common string manipulation problems in a single, lightweight package. It handles Unicode correctly (grapheme clusters, normalization) and is suitable for use in environments without the standard library (requires `alloc`).

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
string_utils = { path = "." }
```

## Usage

The library exposes several modules for different string operations.

```rust
use string_utils::{to_snake_case, slugify, truncate, levenshtein, to_nfc};

fn main() {
    // Case Conversion
    let snake = to_snake_case("camelCase"); // "camel_case"

    // Slugification
    let slug = slugify("Hello World!"); // "hello-world"

    // Manipulation
    let truncated = truncate("Hello World", 5); // "Hello"

    // Similarity
    let dist = levenshtein("kitten", "sitting"); // 3

    // Unicode Normalization
    let nfc = to_nfc("e\u{301}"); // "é"
}
```

## Examples

### Case Conversion
Supported formats: Snake, Camel, Kebab, Pascal, Train.

```rust
use string_utils::case::*;

assert_eq!(to_snake_case("helloWorld"), "hello_world");
assert_eq!(to_camel_case("hello_world"), "helloWorld");
assert_eq!(to_kebab_case("HelloWorld"), "hello-world");
assert_eq!(to_pascal_case("hello_world"), "HelloWorld");
assert_eq!(to_train_case("hello world"), "Hello-World");
```

### Slugification
Converts strings to URL-friendly slugs, handling accents and special characters.

```rust
use string_utils::slug::slugify;

assert_eq!(slugify("Rust/Cargo/Crates.io"), "rust-cargo-crates-io");
assert_eq!(slugify("Crème Brûlée"), "creme-brulee");
```

### Manipulation
Handles truncation and word wrapping with Unicode grapheme awareness (e.g., emojis).

```rust
use string_utils::manipulation::*;

assert_eq!(truncate("👨‍👩‍👧‍👦 Family", 1), "👨‍👩‍👧‍👦");
assert_eq!(word_wrap("The quick brown fox", 10), "The quick\nbrown fox");
```

### Similarity
Calculates Levenshtein distance.

```rust
use string_utils::similarity::levenshtein;

assert_eq!(levenshtein("flaw", "lawn"), 2);
```

### Unicode Normalization
Provides wrappers for NFC, NFD, NFKC, NFKD forms.

```rust
use string_utils::unicode::*;

let s = "e\u{301}";
assert_eq!(to_nfc(s), "\u{00e9}");
```

## Configuration

This library is `no_std` compatible by default but requires `extern crate alloc`.

No special features need to be enabled in `Cargo.toml` as it relies on core dependencies.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal structure and design decisions.

## License

MIT
