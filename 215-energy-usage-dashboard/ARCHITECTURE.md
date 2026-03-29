# Architecture

This document describes the high-level architecture of the Energy Usage Dashboard.

## Overview

The application is a Single Page Application (SPA) built with Next.js 15 (App Router). It leverages server-side rendering (SSR) for initial load and client-side navigation for dynamic interactions.

## Component Structure

```mermaid
graph TD
    RootLayout[src/app/layout.tsx] --> DashboardPage[src/app/page.tsx]
    DashboardPage --> FilterControls[src/components/dashboard/FilterControls.tsx]
    DashboardPage --> CostEstimator[src/components/dashboard/CostEstimator.tsx]
    DashboardPage --> UsageChart[src/components/dashboard/UsageChart.tsx]
    DashboardPage --> PeakAlerts[src/components/dashboard/PeakAlerts.tsx]
    DashboardPage --> DeviceBreakdown[src/components/dashboard/DeviceBreakdown.tsx]

    FilterControls --> Select[src/components/ui/select.tsx]
    CostEstimator --> Card[src/components/ui/card.tsx]
    UsageChart --> Card
    PeakAlerts --> Card
    PeakAlerts --> Badge[src/components/ui/badge.tsx]
    DeviceBreakdown --> Card
```

## Data Flow

1.  **Initial Load**: The `DashboardPage` loads.
2.  **Client Fetch**: `useEffect` in `DashboardPage` triggers a fetch to `/api/energy` with default view parameters (`view=daily`).
3.  **API Route**: `src/app/api/energy/route.ts` receives the request, selects the appropriate mock data based on the view parameter, and calculates summaries.
4.  **Response**: The API returns JSON containing usage data, summary stats, device list, and alerts.
5.  **State Update**: `DashboardPage` updates its state (`data`, `loading`).
6.  **Render**: Components re-render with new data.

## Interaction Flow

1.  **View Change**: User changes the view mode (Daily -> Weekly) via `FilterControls`.
2.  **State Change**: `viewMode` state updates in `DashboardPage`.
3.  **Refetch**: `useEffect` dependency on `viewMode` triggers a new API fetch.
4.  **Update**: Dashboard updates with new data for the selected timeframe.

## Tech Stack Decisions

-   **Next.js 15**: Modern React framework with excellent performance and developer experience.
-   **Tailwind CSS**: Utility-first CSS framework for rapid UI development and consistent design system.
-   **Recharts**: Declarative charting library built with React components, perfect for data visualization.
-   **Playwright**: Reliable end-to-end testing framework ensuring critical user flows work as expected.
