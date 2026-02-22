# Architecture

## Overview

The Customer Churn Dashboard is a client-side rendered application (with some server components) built on Next.js 15 App Router. It uses a mock data layer to simulate backend responses.

## Component Hierarchy

```
src/app/page.tsx (Dashboard Page)
├── Key Metrics Cards (Total Customers, Churn Rate, etc.)
├── RevenueImpactChart (Recharts Area Chart)
├── ChurnRiskChart (Recharts Bar Chart)
├── CohortRetentionTable (Custom Table Component)
└── WinBackCampaigns (Table Component)
```

## Data Flow

1.  **Data Source**: Mock data functions in `src/lib/data.ts`.
2.  **Server Components**: `src/app/page.tsx` fetches data directly from `src/lib/data.ts` during server rendering.
3.  **Client Components**: Visual components (`ChurnRiskChart`, etc.) receive data as props or use `use client` to render interactive elements.

## Directory Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components/dashboard`: Dashboard-specific visualization components.
- `src/components/ui`: Reusable UI components (shadcn/ui style).
- `src/lib`: Data models, mock data generators, and utilities.
- `tests/e2e`: Playwright end-to-end tests.
