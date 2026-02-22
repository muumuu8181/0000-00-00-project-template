# Architecture

## Component Structure

```mermaid
graph TD
    App[App (Root Layout)] --> Home[Home Page]
    Home -->|Props| ModeSelector
    Home -->|Props| StatsDisplay
    Home -->|Props| TypingArea
    Home -->|Props| Heatmap
    Home -->|Props| Leaderboard
    Home -->|State| useTypingGame(Hook)
    Home -->|State| useLeaderboard(Hook)
    useTypingGame --> Types[Stats, KeyStats, GameMode]
    useLeaderboard --> Types
```

## Data Flow

1.  **Initialization**:
    *   `useTypingGame` initializes state (text, userInput, status).
    *   `useEffect` generates initial text based on `mode`.
    *   `useLeaderboard` loads saved scores from `localStorage`.

2.  **Gameplay**:
    *   User types into `<textarea>` (hidden/overlay in `TypingArea`).
    *   `handleInputChange` updates `userInput`.
    *   `stats` (WPM, Accuracy) are recalculated on every render based on `userInput` length and `timeElapsed`.
    *   `keyStats` accumulate errors per expected character.
    *   When `userInput` matches `text`, `status` becomes `finished`.

3.  **Completion**:
    *   `useEffect` in `Home` detects `status === 'finished'`.
    *   Calls `addEntry` from `useLeaderboard` to save result.
    *   "Game Over" modal appears with final stats.

4.  **Persistence**:
    *   Leaderboard data is stored in browser `localStorage` under key `typing-speed-leaderboard`.

## File Organization

- `src/app/`: Next.js App Router pages and layout.
- `src/components/`: React components.
  - `ui/`: Reusable UI primitives (Button, Card).
  - `TypingArea.tsx`: Core game component.
  - `Heatmap.tsx`: Visual keyboard.
- `src/hooks/`: Custom hooks for logic separation.
- `src/lib/`: Utilities and TypeScript interfaces.
- `tests/e2e/`: Playwright test specifications.

## State Management

- **Local State**: Used for game progression (React `useState`).
- **Refs**: Used for managing focus and efficient updates (`useRef`).
- **Persistence**: `localStorage` via `useLeaderboard`.

## Styling

- **Tailwind CSS**: Utility-first CSS framework.
- **Globals**: `src/app/globals.css` defines theme variables and base styles.
