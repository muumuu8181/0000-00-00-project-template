# Log Parser Library

A robust Rust library for parsing, filtering, and analyzing log files. Supports Apache (Common/Combined), Nginx, JSON, and Syslog formats, as well as custom patterns.

## Features

- **Multiple Formats**: Apache Common, Apache Combined, Nginx (Combined), JSON, Syslog (RFC 3164).
- **Custom Patterns**: Define custom log patterns using a flexible syntax.
- **Filtering**: Filter logs by field values, severity level, or service name.
- **Statistics**: Aggregate statistics like request counts, error rates, and field distribution.
- **Streaming**: Process large log files efficiently without loading them entirely into memory.
- **High Performance**: Built with `nom` for fast, zero-copy parsing where possible.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
log-parser = { path = "371-log-parser-rust" } # Adjust path as needed
```

## Usage

### Basic Parsing

```rust
use log_parser::{LogFormat, LogProcessor, models::LogLevel};
use std::io::Cursor;

fn main() {
    let log_data = r#"127.0.0.1 - - [28/Feb/2021:12:34:56 +0000] "GET / HTTP/1.1" 200 1234"#;
    let mut processor = LogProcessor::new(LogFormat::ApacheCommon);

    let entries = processor.process(Cursor::new(log_data)).unwrap();

    for entry in entries {
        println!("Message: {}", entry.message);
        println!("Level: {:?}", entry.level);
    }
}
```

### Streaming Processing

For large files, use `process_stream` with a callback:

```rust
use std::fs::File;
use log_parser::{LogFormat, LogProcessor};

fn main() -> std::io::Result<()> {
    let file = File::open("access.log")?;
    let mut processor = LogProcessor::new(LogFormat::ApacheCombined);

    processor.process_stream(file, |entry| {
        if entry.level == Some(log_parser::models::LogLevel::ERROR) {
            println!("Error found: {}", entry.message);
        }
    }).unwrap();

    Ok(())
}
```

### Filtering and Statistics

```rust
use log_parser::{LogFormat, LogProcessor, filter::LogFilter, filter::FilterCondition, models::LogLevel};

fn main() {
    let mut processor = LogProcessor::new(LogFormat::Json);

    // Set up filter
    let mut filter = LogFilter::new();
    filter.add_condition(FilterCondition::LevelGe(LogLevel::WARN));
    processor.set_filter(filter);

    // Process logs...
    // processor.process(...);

    // Get stats
    let stats = processor.get_stats();
    println!("Total warnings/errors: {}", stats.total_count);
}
```

### Custom Patterns

You can define custom patterns using the `%{TYPE:name}` syntax:

```rust
use log_parser::{LogFormat, parsers::custom::CustomLogParser};

fn main() {
    let pattern = "%{IP:client_ip} %{WORD:method} %{INT:status}";
    let parser = CustomLogParser::new(pattern).unwrap();
    let mut processor = LogProcessor::new(LogFormat::Custom(parser));
    // ...
}
```

Supported types: `IP`, `WORD`, `INT`, `QUOTED`, `BRACKET`, `REST`.

## License

MIT
