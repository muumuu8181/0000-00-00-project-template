# Architecture

## Overview

The Team Performance Dashboard is a client-rendered dashboard hosted on a Next.js App Router application. Data is fetched server-side (simulated) and passed to client components for visualization using Recharts.

## Data Flow

1.  **Request**: User visits `/`.
2.  **Server Fetch**: `src/app/page.tsx` calls `src/lib/mock-data.ts` (representing a service layer) to fetch typed data.
3.  **Client Hydration**: The server passes initial data to Client Components (Charts).
4.  **Interaction**: User interacts with charts (tooltips, etc.).

## Component Hierarchy

```
RootLayout (src/app/layout.tsx)
└── DashboardPage (src/app/page.tsx)
    ├── DashboardHeader (src/components/DashboardHeader.tsx)
    ├── VelocityChart (src/components/charts/VelocityChart.tsx)
    ├── PRTurnaroundChart (src/components/charts/PRTurnaroundChart.tsx)
    ├── DeploymentFrequencyChart (src/components/charts/DeploymentFrequencyChart.tsx)
    └── ContributionTable (src/components/ContributionTable.tsx)
```

## Styling

- **Tailwind CSS**: Used for all styling.
- **Utils**: `clsx` and `tailwind-merge` are used for dynamic class name generation.
- **Theme**: Dark mode support via CSS variables in `globals.css` (currently defaulted to system/light preference).

## Testing Strategy

- **E2E (Playwright)**: Verifies the application runs, charts render, and data is present. This is the primary verification method.
- **Linting**: ESLint and TypeScript checks ensure code quality.
