# Architecture

## Overview

The Note Taking Webapp is a Next.js 15 application using the App Router. It utilizes Server Components for data fetching and Server Actions for data mutations, minimizing client-side JavaScript. The data is stored in a SQLite database managed by Prisma ORM.

## Components

- **Layout (`src/app/layout.tsx`)**: Global layout with Sidebar and Main content area.
- **Sidebar (`src/components/Sidebar.tsx`)**: Navigation for Notebooks and Tags.
- **NoteList (`src/components/NoteList.tsx`)**: Displays a list of notes with search and filtering capabilities.
- **Editor (`src/components/Editor.tsx`)**: Wraps `@uiw/react-md-editor` for rich text editing. It is a Client Component.
- **Search (`src/components/Search.tsx`)**: Search input that updates the URL search params.

## Data Flow

1.  **Read**: Server Components fetch data directly from the database using Prisma.
2.  **Write**: Client Components trigger Server Actions (e.g., `createNote`, `updateNote`, `deleteNote`).
3.  **Revalidation**: Server Actions revalidate paths to update the UI with fresh data.

## Page Structure

- `/`: Dashboard showing pinned notes and recent notes.
- `/notebooks/[id]`: List of notes in a specific notebook.
- `/tags/[id]`: List of notes with a specific tag.
- `/notes/[id]`: The main editing interface for a specific note.

## Database Schema

- **Note**: `id`, `title`, `content`, `isPinned`, `createdAt`, `updatedAt`, `notebookId`.
- **Notebook**: `id`, `name`.
- **Tag**: `id`, `name`.
- **NoteTag**: Many-to-many relationship between Note and Tag.
