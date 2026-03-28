# Architecture

## Component Overview

```mermaid
graph TD
    A[Page (Client Component)] -->|Props| B[DiffEditor]
    B -->|Original Text, Modified Text| C[DiffViewer]
    B -->|Original Text, Modified Text| D[Textarea Inputs]
    B -->|Language, ViewMode| E[Controls]
    C -->|DiffResult| F[SplitView]
    C -->|DiffResult| G[UnifiedView]
    F -->|Lines| H[SyntaxHighlighter]
    G -->|Lines| H[SyntaxHighlighter]
```

## Data Flow

1.  **State Management**: `DiffEditor` component manages the local state (`original`, `modified`, `language`, `viewMode`).
2.  **URL Sync**: `useEffect` hook syncs the local state to the URL search parameters (e.g., `?original=...&modified=...`). This enables permalink sharing.
3.  **Diff Calculation**: When `original` or `modified` text changes, `DiffViewer` uses `computeDiff` (from `src/lib/diff-utils.ts`) to calculate changes.
4.  **Rendering**:
    *   **Unified View**: Renders changes sequentially in a single column. Added lines are green, removed lines are red.
    *   **Split View**: Renders changes in two columns. Matches removed/added blocks side-by-side where possible.

## File Structure

- `src/app/page.tsx`: Main application entry point and state logic.
- `src/components/diff-viewer.tsx`: Core diff rendering logic (Split/Unified).
- `src/lib/diff-utils.ts`: Utility to compute diffs using `diff` library.
- `tests/e2e/`: Playwright end-to-end tests.
