# Architecture & Design

This document describes the high-level architecture of the OpenAPI Preview Webapp.

## System Overview

The application is a single-page web application built with **Next.js 15 (App Router)** and **TypeScript**. It provides a user interface to input OpenAPI specifications (via text or file upload), validate them, render interactive documentation using **Redoc**, and compare two versions of a specification to highlight structural changes.

## Components

### Core Components

- **SpecEditor:** Handles user input for OpenAPI specifications. It supports both manual text entry and file uploads. It uses `js-yaml` to parse the input into a JavaScript object.
- **SpecViewer:** Embeds the `RedocStandalone` component from `redoc` to render the OpenAPI specification. It handles error states if the spec is invalid.
- **DiffViewer:** Compares two parsed OpenAPI objects (Current vs Previous) using `microdiff`. It identifies additions, removals, and modifications, and highlights potential breaking changes (e.g., removal of paths or operations).

### Utilities (`src/lib`)

- **parser.ts:** Responsible for parsing JSON/YAML strings and performing basic validation (checking for `openapi` or `swagger` fields).
- **diff.ts:** Contains the logic for comparing two specs and determining if a change is potentially breaking.

### UI Components (`src/components/ui`)

Reusable UI components built with **Tailwind CSS** and structured similarly to `shadcn/ui`:
- `Button`, `Input`, `Textarea`
- `Card`, `Alert`, `Badge`
- `Tabs` (custom implementation for controlled tab switching)

## Data Flow

1.  **Input:** User enters text or uploads a file in `SpecEditor`.
2.  **Parsing:** The input string is passed to `parseSpec` in `src/lib/parser.ts`.
3.  **State Update:**
    - If valid, the parsed object is stored in the component state (`currentSpec` or `prevSpec`).
    - If invalid, an error message is stored (`currentError` or `prevError`).
4.  **Rendering:**
    - The `SpecViewer` receives the valid `currentSpec` object and renders the documentation.
    - The `DiffViewer` receives both `currentSpec` and `prevSpec` objects, computes the difference, and renders the list of changes.

## Directory Structure

```
src/
  app/          # Next.js App Router (page.tsx, layout.tsx)
  components/   # React Components
    ui/         # Reusable UI components
    SpecEditor  # Feature component
    SpecViewer  # Feature component
    DiffViewer  # Feature component
  lib/          # Business logic (parsing, diffing)
tests/
  e2e/          # Playwright E2E tests
```
