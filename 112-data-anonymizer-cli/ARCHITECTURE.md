# Architecture

This document describes the high-level architecture of the Data Anonymizer CLI.

## Components

1. **CLI (`src/cli.py`)**: Entry point using Click. Handles argument parsing, config loading, and orchestrating the anonymization process. It uses Rich for formatted output.
2. **Config Loader (`src/config.py`)**: Parses YAML configuration files into `AnonymizerConfig` objects. Validates the structure and rules.
3. **Anonymizer (`src/anonymizer.py`)**: Core logic applying transformations on Pandas DataFrames. It iterates over the DataFrame and applies rules defined in the config.
4. **Utilities (`src/utils.py`)**: Pure helper functions for specific transformations like `mask_email` and `hash_value`.

## Data Flow

1. **Input**: User provides input file (CSV/JSON) and config file.
2. **Loading**: `CLI` loads the config via `Config Loader` and reads the input file into a Pandas DataFrame.
3. **Processing**: `CLI` instantiates `Anonymizer` with the config. `Anonymizer` processes the DataFrame, column by column, applying transformations.
4. **Output**: The transformed DataFrame is saved to the output file (CSV/JSON).

## Design Decisions

- **Pandas**: Chosen for efficient DataFrame manipulation and broad support for CSV/JSON formats.
- **Click**: Standard library for creating robust CLIs in Python.
- **Faker**: Industry standard for generating fake data.
- **Rich**: Provides a better user experience with colorful output and traceback handling.
- **Strict Mode**: MyPy strict mode is enabled to ensure type safety.
- **Tests**: Pytest is used for comprehensive testing, covering unit tests for logic and integration tests for the CLI.
