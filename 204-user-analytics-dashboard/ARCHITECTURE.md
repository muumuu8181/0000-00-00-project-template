# Architecture & Data Flow

## System Overview

The application is a client-side rendered dashboard built with Next.js 15 (App Router). It uses a modular component structure, separating UI components from analytics-specific logic.

## Component Structure

```
src/
  app/                 # App Router (Next.js)
    layout.tsx         # Root Layout (Header, Tailwind Base)
    page.tsx           # Dashboard Page (State, Data Fetching, Chart Integration)
    globals.css        # Global CSS (Tailwind + Shadcn theme)
  components/
    ui/                # UI Primitives (Card, Button, Select) - Shadcn-inspired
    analytics/         # Specific Chart Components (Recharts wrappers)
      FunnelChart.tsx
      RetentionCohort.tsx
      SessionHistogram.tsx
      GeoDistribution.tsx
  lib/                 # Utilities
    mock-data.ts       # Mock Data Generators (simulating API)
    utils.ts           # Helper functions (cn for class merging)
```

## Data Flow

1.  **State Management**: `DashboardPage` (`src/app/page.tsx`) holds the state for the selected time range (`timeRange`) and loading status (`loading`).
2.  **Data Fetching**: When `timeRange` changes, a `useEffect` triggers a simulated async fetch from `mock-data.ts`.
3.  **Data Transformation**: Mock data functions (`getFunnelData`, etc.) generate fresh data based on the input parameters (e.g., more users for longer time ranges).
4.  **Rendering**:
    - While fetching, a loading state is shown.
    - Upon completion, data is passed as props to the chart components.
    - Components render visualizations using `Recharts` and table layouts.

## Key Technologies

-   **Next.js 15**: Framework for SSR/CSR.
-   **TypeScript**: Type safety for data models (`FunnelStep`, `CohortData`, etc.).
-   **Recharts**: SVG-based charting library.
-   **Tailwind CSS**: Utility-first styling.
-   **Playwright**: End-to-end testing of user flows and visual regression (via assertions).

## Testing Strategy

-   **E2E Tests (`tests/e2e/`)**:
    -   Verify the dashboard loads correctly.
    -   Check that all charts are present.
    -   Validate interactivity (changing the time range updates the data displayed).
    -   Ensure loading states function as expected.
