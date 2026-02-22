# Architecture

## Overview

The application is a client-side heavy Next.js 15 application. It uses LocalStorage for persisting custom shortcut sets and progress tracking, avoiding the need for a backend database for simple usage.

## Component Diagram

```mermaid
graph TD
    A[Root Layout] --> B[Dashboard Page]
    A --> C[Trainer Page]
    A --> D[Custom Sets Page]

    B --> E[Set Selector]
    B --> F[Stats Display]

    C --> G[Flashcard Component]
    C --> H[Quiz Component]

    D --> I[Edit Custom Set Page]
    I --> J[Set Form]
    I --> K[Shortcut Form]

    F --> L[LocalStorage Service]
    E --> L
    G --> M[Data Layer]
    H --> M
    L --> M
```

## Data Flow

1. **Shortcuts Data**:
    - Predefined sets (VS Code, Vim, Emacs) are static in `src/lib/data.ts`.
    - Custom sets are stored in `localStorage` under `shortcut-trainer-custom-sets`.
    - `src/lib/storage.ts` provides a unified API (`getAllSets`, `getSetById`) to access both.

2. **Quiz & Stats**:
    - Quiz results update statistics in `localStorage` (`shortcut-trainer-stats`).
    - `StatsDisplay` reads this data to show weak spots.

3. **Routing**:
    - `/` (Dashboard): Main entry point.
    - `/trainer?mode=[mode]&setId=[id]`: Dynamic trainer interface.
    - `/custom`: List custom sets.
    - `/custom/[id]`: Edit specific custom set.

## State Management

- **Local Component State**: Used for UI interactions (e.g., current card index, quiz answer input).
- **React Context**: Not used; simple prop drilling and URL state (query params) suffice.
- **Persistence**: `localStorage` acts as the "database".

## Testing Strategy

- **E2E (Playwright)**: Covers critical user journeys (Navigation, Quiz flow, CRUD for custom sets).
- **Unit/Integration**: Implicitly covered via E2E due to simple logic.
