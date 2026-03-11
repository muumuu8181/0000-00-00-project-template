# Architecture

## Components

### 1. Loader (`src/validator/loader.go`)
- Responsible for reading files from disk.
- Detects format (JSON/YAML/TOML) based on extension.
- Unmarshals content into a generic `interface{}` (usually `map[string]interface{}`).
- Normalizes map keys to strings to ensure compatibility with JSON Schema libraries, handling edge cases where YAML parsers might return `interface{}` keys.

### 2. Schema Validator (`src/validator/schema.go`)
- Uses `santhosh-tekuri/jsonschema/v5`.
- Compiles JSON Schema files from the provided path.
- Validates the loaded config `interface{}` against the compiled schema.
- Flattens the recursive `ValidationError` tree into a user-friendly list of strings, reporting all violations at once.

### 3. Struct Validator (`src/validator/structs.go`)
- Implements a registry-based system for Go struct validators (`CustomValidator` interface).
- Uses `go-playground/validator` for tag-based validation on structs.
- Provides a sample `ExampleConfigValidator` (`example-config`).
- Converts generic `interface{}` to specific structs via JSON round-trip (Marshal -> Unmarshal) to handle type conversion before running struct validation.

### 4. Core Logic (`src/validator/validator.go`)
- Orchestrates the flow: `LoadConfig` -> Extract Profile (optional) -> Validate (Schema or Struct).
- Handles "multi-env profiles" by navigating the loaded map to the specified profile key (e.g., `development`, `production`).

### 5. CLI (`src/cmd`)
- Built with `spf13/cobra`.
- `root.go`: Entry point.
- `validate.go`: Handles the `validate` command, parses flags (`--config`, `--schema`, `--profile`, `--validator`), invokes the core logic, and manages exit codes (0 for success, 1 for validation failure, 2 for execution errors).

## Design Decisions
- **Loose Coupling**: The `validator` package is independent of the CLI, allowing it to be used as a library in other Go applications.
- **JSON Schema as Primary**: JSON Schema is the industry standard for language-agnostic validation, making the tool versatile.
- **Interface{} for Flexibility**: Loading everything into `interface{}` allows handling any configuration structure without defining Go types upfront, crucial for a generic tool.
- **Strict Mode**: The tool enforces strict validation rules and reports all errors found, rather than stopping at the first one.
