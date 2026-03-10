# Multi-Format Configuration Loader

A Rust library for loading configuration from multiple file formats (TOML, YAML, JSON) and environment variables, merging them into a single typed struct.

## Overview

Configuration management is complex. This library simplifies it by allowing you to:
- Load config from multiple files.
- Override values with environment variables.
- Merge nested structures.
- Validate configuration via strong typing (Serde).

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
config_loader = { path = "." } # Or git url
serde = { version = "1.0", features = ["derive"] }
```

## Usage

### 1. Define your Configuration Struct
Derive `serde::Deserialize` for your configuration struct.

```rust
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct AppConfig {
    server: ServerConfig,
    database: DatabaseConfig,
}

#[derive(Debug, Deserialize)]
struct ServerConfig {
    host: String,
    port: u16,
}
// ...
```

### 2. Load Configuration

```rust
use config_loader::ConfigLoader;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut loader = ConfigLoader::new();

    // Load from files (order matters: later files override earlier ones)
    loader.add_file("config.toml")?;
    loader.add_file("config.local.yaml")?;

    // Load from environment variables (APP_SERVER__PORT overrides server.port)
    loader.add_env("APP_");

    // Build and validate
    let config: AppConfig = loader.build()?;

    println!("{:?}", config);
    Ok(())
}
```

## Examples

### TOML (`config.toml`)
```toml
[server]
host = "localhost"
port = 8080
```

### Environment Variable Override
```bash
export APP_SERVER__PORT=9090
./my_app
# Result: port = 9090
```

### CLI Example
This repository includes a CLI example. Run it with:
```bash
cargo run -- --config test_config.toml --env-prefix APP_
```

## Configuration

The loader supports:
- **TOML**: Standard `.toml` files.
- **YAML**: Standard `.yaml` or `.yml` files.
- **JSON**: Standard `.json` files.
- **Environment Variables**:
    - Prefix-based filtering (e.g., `APP_`).
    - Double underscore `__` for nesting (e.g., `SECTION__KEY`).
    - Type inference (bool, int, float).

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design documentation.

## License

MIT
