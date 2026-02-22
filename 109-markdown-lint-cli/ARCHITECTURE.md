# Architecture

## Overview

The `markdown-lint-cli` uses a plugin-based architecture where the core engine parses Markdown files and delegates analysis to registered rules.

## High-Level Diagram

```
[ CLI (Typer) ] --> [ Config Loader ]
       |
       v
[ Linter Engine ] --> [ Mistune Parser ]
       |                    |
       |                    v
       +--------------> [ AST (Abstract Syntax Tree) ]
                            |
       +--------------------+
       |
       v
[ Rules (Base Rule) ]
   |
   +-- HeadingHierarchyRule
   +-- AltTextRule
   +-- InternalLinkRule
```

## Components

### 1. CLI (`main.py`)
- Entry point using `Typer`.
- Handles argument parsing (files, directories, config).
- Discovers Markdown files (`.md`) recursively.
- Formats output using `Rich` (tables, colors).

### 2. Configuration (`config.py`)
- Loads settings from `.markdown-lint.yaml` or CLI arguments.
- Defines which rules are enabled/ignored.
- Uses `PyYAML`.

### 3. Linter Engine (`linter.py`)
- Orchestrates the linting process.
- Initializes `mistune` markdown parser.
- Iterates over files and applies rules.
- Aggregates `LintError` objects.

### 4. Rules (`rules/`)
- **Base Rule**: Abstract base class defining the `check(ast, source, filename)` interface.
- **Specific Rules**:
    - `heading.py`: Checks heading increments using AST for structure and regex for line numbers.
    - `image.py`: Traverses AST to find images without alt text.
    - `link.py`: Traverses AST to find internal links and verifies file existence.

## Design Decisions

- **Mistune**: Chosen for its fast and accurate CommonMark compliance and AST generation.
- **AST vs Regex**: We prioritize AST for semantic correctness (ignoring code blocks) but fall back to source scanning for line numbers as Mistune AST lacks source maps.
- **Rich**: Provides a modern, readable terminal output.
- **Typer**: Type-safe, easy-to-use CLI framework.
