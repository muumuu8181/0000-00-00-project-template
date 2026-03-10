# Architecture

## Component Structure

```mermaid
graph TD
    Page[src/app/page.tsx]
    Input[ChangelogInput]
    Controls[ChangelogControls]
    Preview[ChangelogPreview]
    API[src/app/api/parse/route.ts]
    ParserLib[conventional-commits-parser]
    Categorizer[src/lib/categorizer.ts]

    Page --> Input
    Page --> Controls
    Page --> Preview
    Page -- POST /api/parse --> API
    API --> ParserLib
    Page -- Categorize --> Categorizer
```

## Data Flow

1. **User Input**: User pastes commits into `ChangelogInput`.
2. **Parsing**:
   - `Page` sends input string to `/api/parse`.
   - `API` splits string by newlines and uses `conventional-commits-parser` to parse each line into a structured object (`Commit`).
   - `API` returns `ParsedCommit[]`.
3. **Categorization**:
   - `Page` receives parsed commits.
   - `categorizeCommits` utility maps commit types (feat, fix, etc.) to sections (Added, Fixed, Changed).
   - Commits are formatted as markdown strings (e.g. `**scope:** subject`).
4. **Display & Edit**:
   - `ChangelogPreview` renders sections.
   - User edits items (updates state in `Page`).
5. **Export**:
   - `ChangelogControls` triggers Markdown generation from current state.
   - Markdown is copied or downloaded.

## Directory Structure

- `src/app`: Next.js App Router pages and API routes.
- `src/components`: React UI components.
- `src/lib`: Utilities and types.
- `tests/e2e`: Playwright tests.
