# Architecture

This document describes the high-level architecture of `jsonfmt`.

## Components

The application follows a standard Go CLI structure:

1.  **Entry Point (`src/main.go`)**: Initializes the CLI.
2.  **CLI Layer (`src/cmd`)**: Uses `spf13/cobra` to handle command-line arguments, flags, and help text.
3.  **Core Logic (`src/jsonfmt`)**: Contains the business logic for JSON processing.
    -   `Formatter`: Handles pretty printing using `encoding/json`.
    -   `Minifier`: Handles compaction using `encoding/json`.
    -   `Validator`: Handles syntax checking and JSON Schema validation using `xeipuuv/gojsonschema`.
    -   `Extractor`: Implements dot-notation path traversal.
    -   `Colorizer`: Implements syntax highlighting using a custom lexer and `fatih/color`.

## Data Flow

```mermaid
graph TD
    A[Input (Stdin/File)] --> B[CLI Layer]
    B --> C{Validation?}
    C -- Yes --> D[Validator]
    C -- No --> E{Extraction?}
    D --> E
    E -- Yes --> F[Extractor]
    E -- No --> G{Minify?}
    F --> G
    G -- Yes --> H[Minifier]
    G -- No --> I[Formatter]
    H --> J{Colorize?}
    I --> J
    J -- Yes --> K[Colorizer]
    J -- No --> L[Output]
    K --> L
```

## Design Decisions

-   **Modular Package**: Logic is separated into `jsonfmt` package to allow reuse and easier testing.
-   **Standard Libraries**: Prefer `encoding/json` where possible for reliability.
-   **Colorization**: Implemented a simple lexical scanner to avoid complex dependencies or performance overhead of full parsing for coloring only.
-   **Error Handling**: Errors are propagated up to the CLI layer for consistent reporting.
