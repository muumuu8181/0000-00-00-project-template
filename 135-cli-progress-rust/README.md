# cli-progress-rust

A thread-safe, async-compatible terminal progress bar library for Rust.

## Overview

`cli-progress-rust` is a lightweight library for creating progress bars in command-line applications. It supports:
- Single and Multi-bar layouts.
- ETA calculation.
- Custom styling and templates.
- Spinner variants.
- Thread-safe updates using `Arc<Mutex<...>>`.

## Installation

Add the following to your `Cargo.toml`:

```toml
[dependencies]
cli-progress-rust = { path = "." } # For local use, or version if published
crossterm = "0.27"
```

(Note: Since this is a local library in this repo, use the path or git dependency).

## Usage

### Single Bar

```rust
use cli_progress_rust::bar::ProgressBar;
use std::thread;
use std::time::Duration;

fn main() {
    let pb = ProgressBar::new(100);

    for _ in 0..100 {
        pb.inc(1);
        thread::sleep(Duration::from_millis(50));
    }
    pb.finish_with_message("Done!");
}
```

### Multi Bar

```rust
use cli_progress_rust::multi::MultiBar;
use std::thread;
use std::time::Duration;

fn main() {
    let mb = MultiBar::new();
    let pb1 = mb.add(100);
    let pb2 = mb.add(200);

    let t1 = thread::spawn(move || {
        for _ in 0..100 {
            pb1.inc(1);
            thread::sleep(Duration::from_millis(50));
        }
        pb1.finish();
    });

    let t2 = thread::spawn(move || {
        for _ in 0..200 {
            pb2.inc(1);
            thread::sleep(Duration::from_millis(30));
        }
        pb2.finish();
    });

    mb.join().unwrap();
    t1.join().unwrap();
    t2.join().unwrap();
}
```

## Examples

See `tests/` for more examples.

## Configuration

You can customize the look using `ProgressStyle`.

```rust
use cli_progress_rust::style::ProgressStyle;
use crossterm::style::Color;

let style = ProgressStyle::new()
    .with_template("{spinner} {bar} {pos}/{len} ({eta})")
    .with_bar_chars('█', '░')
    .with_color(Color::Cyan);

pb.set_style(style);
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
