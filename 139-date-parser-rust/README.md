# Date Parser Rust

A flexible, timezone-aware date parsing library for Rust, supporting 50+ formats and natural language inputs.

## Overview

`date_parser_rust` provides a robust solution for parsing date strings from various sources. It handles:
- **Standard Formats**: ISO 8601, RFC 3339, RFC 2822, and common regional formats (US, EU, etc.).
- **Natural Language**: Phrases like "tomorrow", "next Monday", "in 2 days", "3 weeks ago".
- **Timezone Awareness**: Parses dates with offsets and converts them to a target timezone (using IANA timezone database).

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
date_parser_rust = "0.1.0"
```

## Usage

The primary entry point is the `parse_date` function.

```rust
use date_parser_rust::parse_date;

fn main() {
    // Standard ISO with UTC
    let dt = parse_date("2023-10-25T14:30:00Z", Some("UTC")).unwrap();
    println!("{}", dt);

    // Natural language converted to specific timezone
    let dt_ny = parse_date("tomorrow", Some("America/New_York")).unwrap();
    println!("{}", dt_ny);
}
```

## Examples

### Parsing Standard Formats

```rust
// ISO 8601
parse_date("2023-12-25T09:00:00+00:00", None);

// US Format
parse_date("12/25/2023", None); // Defaults to midnight

// Textual
parse_date("Mon, 25 Dec 2023 09:00:00 +0000", None);
```

### Parsing Natural Language

```rust
// Relative to current time
parse_date("now", None);
parse_date("tomorrow", None);
parse_date("yesterday", None);

// Day of week
parse_date("next Friday", None);
parse_date("last Monday", None);

// Durations
parse_date("in 3 days", None);
parse_date("2 weeks ago", None);
```

### Timezone Conversion

```rust
// Input has offset (+02:00), output converted to UTC
let dt = parse_date("2023-10-25T12:00:00+02:00", Some("UTC")).unwrap();
// Result: 2023-10-25 10:00:00 UTC

// Input has no offset, assumed local/target, output in America/New_York
let dt = parse_date("2023-10-25 12:00:00", Some("America/New_York")).unwrap();
// Result: 2023-10-25 12:00:00 EDT (or EST)
```

## Configuration

The library uses `chrono` and `chrono-tz` internally. No external configuration files are required.
Behavior is controlled via arguments to `parse_date`:
- `input`: The string to parse.
- `timezone`: Optional target timezone name (e.g., "Europe/London"). If `None`, defaults to `UTC`.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
