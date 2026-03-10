# Architecture

## Overview

The application is a single-page Next.js application that provides text transformation tools directly in the browser. It leverages Next.js App Router and React Server Components (RSC) where applicable, but primarily uses Client Components for interactive text manipulation.

## Component Structure

```mermaid
graph TD
    A[Layout] --> B[Page]
    B --> C[Tool Selector (Tabs/Select)]
    B --> D[Text Area Input]
    B --> E[Transformation Options]
    B --> F[Text Area Output]
    E --> G[Transform Logic (lib/transformations.ts)]
```

- **src/app/page.tsx**: Main page component handling state and layout.
- **src/components/ui/**: Reusable UI components (Button, Textarea, Card, Tabs).
- **src/lib/transformations.ts**: Pure functions for text processing.

## Data Flow

1.  User inputs text in the `Textarea`.
2.  User selects a tool/transformation type.
3.  Application applies the transformation using `lib/transformations.ts`.
4.  Result is displayed in the output `Textarea` or replaces the input (depending on UX choice).

## Tech Stack Details

- **Next.js 15**: Framework for React.
- **Tailwind CSS**: Utility-first CSS framework.
- **Playwright**: End-to-end testing framework.
