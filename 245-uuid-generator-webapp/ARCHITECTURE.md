# Architecture

## Components

- **Pages**:
  - `src/app/page.tsx`: Main dashboard.
- **Components**:
  - `Generator`: Handles ID generation logic and UI.
  - `Validator`: Handles validation and inspection logic.
  - `Header`: Application navigation/title.
  - `ui/*`: Reusable atomic components.
- **Logic**:
  - `src/lib/generators.ts`: ID generation wrappers.
  - `src/lib/validator.ts`: Validation and timestamp extraction.

## Data Flow

1. User interacts with Generator/Validator forms.
2. Components call `lib` functions.
3. State is updated and rendered.

## Tech Stack
- Next.js 15 (App Router)
- React 19
- Tailwind CSS
- Playwright (E2E)
