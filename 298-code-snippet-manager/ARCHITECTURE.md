# Architecture

## Overview

The Code Snippet Manager is a full-stack Next.js application using the App Router. It uses SQLite for persistence and React Server Components (RSC) for efficient data fetching.

## Components

### Backend (Server)
- **Database:** `better-sqlite3` is used to interact with a local SQLite file (`snippets.db`).
- **Server Actions:** Located in `src/lib/actions.ts`. Handle CRUD operations securely.
  - `getSnippets(searchQuery)`: Fetches and filters snippets.
  - `createSnippet(formData)`: Validates and inserts a new snippet.
  - `updateSnippet(id, formData)`: Updates an existing snippet.
  - `deleteSnippet(id)`: Removes a snippet.
- **API Routes:**
  - `src/app/api/export/route.ts`: Provides a JSON export of all snippets.

### Frontend (Client/Server Components)
- **Pages (Server Components):**
  - `src/app/page.tsx`: Main dashboard. Fetches snippets based on URL search params.
  - `src/app/new/page.tsx`: Page for creating a snippet.
  - `src/app/[id]/edit/page.tsx`: Page for editing. Fetches snippet by ID.
- **Components:**
  - `SnippetList.tsx`: Renders the list of `Card` components.
  - `SnippetForm.tsx`: Interactive form using `useActionState` for handling form submissions.
  - `Search.tsx`: Client component that updates URL search params with debounce.
  - `CopyButton.tsx`: Client component for clipboard interactions.
  - `SyntaxHighlighter.tsx`: Wrapper around `react-syntax-highlighter` for code display.
  - `ui/*.tsx`: Reusable UI primitives (Button, Input, Card, etc.) styled with Tailwind CSS.

## Data Flow

1.  **View List:**
    - User visits `/`.
    - `page.tsx` reads `searchParams`.
    - Calls `getSnippets()` server action.
    - Renders `SnippetList` with data.

2.  **Create Snippet:**
    - User submits form on `/new`.
    - `SnippetForm` invokes `createSnippet` server action.
    - Server validates, inserts into DB, and revalidates path.
    - User is redirected to `/`.

3.  **Search:**
    - User types in `Search` input.
    - URL is updated (e.g., `/?q=react`).
    - `page.tsx` re-renders with new `searchParams`.
    - New data is fetched and displayed.

## Directory Structure

```
src/
  app/            # App Router pages and API routes
  components/     # React components
    ui/           # Low-level UI primitives
  lib/            # Utilities and server actions
    db.ts         # Database connection
    actions.ts    # Server actions
tests/
  e2e/            # Playwright tests
```
