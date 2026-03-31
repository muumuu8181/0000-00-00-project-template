# Architecture

## Overview
This application is a client-side unit converter built using Next.js 15 App Router.

## Tech Stack
- **Framework**: Next.js 15 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, clsx, tailwind-merge
- **Logic**: mathjs (unit conversion)
- **State Management**: React State + LocalStorage (History)
- **Testing**: Playwright (E2E)

## Directory Structure
- `src/app`: Next.js App Router pages and layout.
- `src/components`: React components.
  - `ui`: generic components (button, input, etc.)
  - `converter-form`: specific feature components.
- `src/lib`: Utilities and core logic (`converter.ts`).

## Data Flow
1. User inputs value and selects units.
2. `converter-form` component calls `convert` function from `src/lib/converter.ts`.
3. Result is updated in state.
4. Successful conversion is added to history (in `localStorage`).

## Deployment
CI pipeline runs lint, build, and E2E tests on GitHub Actions.
