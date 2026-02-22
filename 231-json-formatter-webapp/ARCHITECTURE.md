# Architecture & Design

This document describes the high-level architecture of the `231-json-formatter-webapp`.

## Overview

The application is a single-page application (SPA) built with Next.js App Router, using client-side rendering for rich interactions (Monaco Editor).

## Component Structure

```mermaid
graph TD
    A[RootLayout] --> B[HomePage]
    B --> C[Toolbar]
    B --> D[EditorContainer]
    D --> E[JsonEditor]
    D --> F[DiffEditor]
    B --> G[ValidationResult]
    E --> H[Monaco Editor]
    F --> I[Monaco Diff Editor]
```

## Directory Structure

- `src/app`: Next.js App Router files. `page.tsx` is the main entry point and state container.
- `src/components`: UI components.
  - `editor`: Wrappers for Monaco Editor (`JsonEditor`, `DiffEditor`).
  - `ui`: Reusable atomic components (`Button`, `Select`, `Textarea`).
- `src/lib`: Utility functions (`formatJson`, `validateJson`, `cn`).
- `tests/e2e`: Playwright end-to-end tests.

## Data Flow

1.  **State Management:** `page.tsx` holds the application state:
    - `jsonInput`: The current JSON string being edited.
    - `mode`: The current view (`format`, `validate`, `diff`).
    - `validationResult`: The outcome of the last validation attempt.
    - `diffInput`: The second JSON string for diff comparison.

2.  **User Interaction:**
    - User types in `JsonEditor` -> `onChange` updates `jsonInput`.
    - User clicks "Format" -> `formatJson` utility processes `jsonInput` -> State updated.
    - User clicks "Validate" -> `validateJson` utility checks `jsonInput` against `schemaInput` (using Ajv) -> `validationResult` updated.

## Key Decisions

- **Client-Side Rendering:** Monaco Editor is a heavy client-side library. All editor components are marked `"use client"` to avoid SSR issues.
- **Ajv for Validation:** Uses `Ajv` for robust JSON Schema validation, supporting standard draft specs.
- **Tailwind CSS:** Used for utility-first styling, enabling rapid UI development.
