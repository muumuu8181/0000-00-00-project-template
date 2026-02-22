# Architecture Documentation

## Overview
This is a Book Library Web Application built with Next.js 15, React Server Components, Tailwind CSS, and SQLite (via Prisma). It allows users to manage their book collection, track reading progress, and filter books by status.

## Component Structure

```mermaid
graph TD
    RootLayout[RootLayout (src/app/layout.tsx)]
    RootLayout --> Dashboard[Dashboard (src/app/page.tsx)]
    RootLayout --> AddPage[Add Book Page (src/app/add/page.tsx)]
    RootLayout --> EditPage[Edit Book Page (src/app/edit/[id]/page.tsx)]

    Dashboard --> FilterBar[FilterBar (src/components/FilterBar.tsx)]
    Dashboard --> BookList[Book List (Grid)]
    BookList --> BookCard[BookCard (src/components/BookCard.tsx)]

    AddPage --> BookForm[BookForm (src/components/BookForm.tsx)]
    EditPage --> BookForm
```

## Data Flow

1.  **Reading Data**:
    - `src/app/page.tsx` fetches books directly from the database using `getBooks` (Server Action / Function).
    - Data is passed down to `BookCard` components.

2.  **Mutating Data**:
    - **Add/Edit**: Uses `BookForm` which submits a `FormData` to Server Actions (`addBook`, `updateBook`).
    - **Delete**: `BookCard` invokes `deleteBook` Server Action directly.
    - **Progress Update**: `BookCard` invokes `updateProgress` Server Action for inline updates.

3.  **State Management**:
    - URL Search Params are used for filtering (managed by `FilterBar` and read by `page.tsx`).
    - Server Actions handle database mutations and trigger `revalidatePath` to refresh the UI.

## Database Schema
The database is SQLite managed by Prisma.

**Book Model**:
- `id`: Unique Identifier
- `title`, `author`, `genre`: Basic info
- `status`: WANT_TO_READ, READING, COMPLETED
- `rating`: 0-5
- `totalPages`, `currentPage`: Progress tracking
- `coverUrl`: Optional image URL

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite + Prisma
- **Testing**: Playwright (E2E)
