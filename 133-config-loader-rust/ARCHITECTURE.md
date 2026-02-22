# Architecture

## Overview
The `config_loader` library provides a robust way to load configuration from multiple sources (files, environment variables) and merge them into a single typed struct.

## Components

### 1. ConfigLoader
The central struct that orchestrates the loading process.
- **State**: Maintains a list of configuration sources (`Vec<serde_json::Value>`).
- **Input**: Accepts file paths (TOML, YAML, JSON) and environment variable prefixes.
- **Output**: Produces a deserialized struct `T`.

### 2. Intermediate Representation
We use `serde_json::Value` as the intermediate format for all configuration sources.
- TOML -> `serde_json::Value`
- YAML -> `serde_json::Value`
- JSON -> `serde_json::Value`
- Env Vars -> `serde_json::Value` (constructed object)

### 3. Merging Strategy
The `build()` method iterates through all sources in the order they were added.
- **Base**: Starts with `Value::Null`.
- **Merge**: Recursively merges objects.
    - If both are Objects, their keys are merged.
    - If keys collide, the later source overwrites the earlier one.
    - If types mismatch (e.g., Object vs Scalar), the later source completely overwrites the earlier one.

### 4. Environment Variable Parsing
Environment variables are parsed to construct a hierarchical JSON object.
- **Prefix**: Only variables starting with the given prefix are processed.
- **Structure**: Double underscores (`__`) denote nesting.
    - `APP_SERVER__PORT=8080` -> `{ "server": { "port": 8080 } }`
- **Type Inference**: Values are attempted to be parsed as `bool`, `int`, `float`. If parsing fails, they remain `String`.

## Flow

1. **Initialize**: `ConfigLoader::new()`
2. **Add Sources**: `loader.add_file("config.toml")` -> Parsed to Value, pushed to list.
3. **Add Env**: `loader.add_env("APP_")` -> Env vars scanned, object constructed, pushed to list.
4. **Build**: `loader.build::<AppConfig>()`
    - Merge all Values.
    - Deserialize merged Value into `AppConfig` using `serde`.

## Design Decisions
- **`serde_json::Value`**: Chosen for its flexibility and robust `serde` integration. It handles most primitive types and maps well to configuration structures.
- **Layered Loading**: Storing sources in a list allows for explicit precedence (later sources override earlier ones).
- **Strict Typing**: Final output is always a typed struct, ensuring compile-time safety for application usage.
