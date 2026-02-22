# Architecture

This document describes the design and components of `yaml-merger`.

## Overview

The application is structured as a Go CLI tool using the `cobra` library for command handling and `gopkg.in/yaml.v3` for YAML processing.

## Components

The system is divided into three main components:

1.  **Entry Point (`src/main.go`)**:
    - Initializes the application.
    - Calls `cmd.Execute()`.

2.  **CLI Layer (`src/cmd/`)**:
    - Defines the root command and flags.
    - Validates inputs.
    - Orchestrates the file reading, merging, and output formatting.

3.  **Merger Core (`src/merger/`)**:
    - `DeepMerge`: The core recursive function that merges two maps.
    - `ApplyOverrides`: Handles dot-notation path setting.
    - `ArrayStrategy`: Defines behavior for array collisions (`append` vs `replace`).

## Component Diagram (ASCII)

```ascii
+-------------------+
|      User         |
+---------+---------+
          |
          v
+---------+---------+
|   src/main.go     |
+---------+---------+
          |
          v
+---------+---------+      +-------------------+
|   src/cmd/root.go +----->| src/merger/merger |
| (Cobra Commands)  |      |   (Deep Logic)    |
+---------+---------+      +-------------------+
          |                          ^
          | Reads                    | Merges
          v                          |
    +-----+-----+                    |
    | YAML Files|--------------------+
    +-----------+
```

## Data Flow

1.  **Parse Arguments**: CLI parses file paths and flags (`--output`, `--array-mode`, `--set`).
2.  **Read Files**: CLI reads content of each file sequentially.
3.  **Unmarshal**: Each file content is unmarshalled into `map[string]interface{}`.
4.  **Merge**:
    - Start with an empty result map.
    - For each file's map, merge it into the result map using `DeepMerge`.
    - If keys collide:
        - Maps are merged recursively.
        - Arrays are appended or replaced based on strategy.
        - Scalars are overwritten.
5.  **Apply Overrides**: Apply any `--set` overrides to the result map.
6.  **Marshal & Output**: Convert the final map to YAML or JSON and print to stdout.

## Design Decisions

- **Why `reflect`?**: `yaml.v3` unmarshals into generic `interface{}` structures. To robustly handle type checking (Map vs Slice vs Scalar) without excessive type assertions, `reflect` provides a clean way to inspect `Kind()`.
- **Why `map[string]interface{}`?**: While `yaml.Node` preserves comments, it is complex to manipulate for logic-heavy merging (especially array strategies). Generic maps are easier to work with for data merging where comment preservation isn't a strict requirement.
- **Why CLI Flags?**: To keep the tool stateless and easy to use in CI/CD pipelines (e.g., merging configs on the fly).
