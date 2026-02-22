# Architecture

## Directory Structure

-   `src/app/`: Next.js App Router pages.
    -   `page.tsx`: Main Dashboard (Overview).
    -   `campaigns/page.tsx`: Campaign list.
    -   `attribution/page.tsx`: Attribution details.
-   `src/components/`: React components.
    -   `ui/`: Reusable primitives (Card, Button, Input).
    -   `charts/`: Recharts wrappers (Funnel, Trend, Bar).
    -   `dashboard/`: Business logic widgets (KPI, Tables).
-   `src/lib/`: Utilities and types.
    -   `types.ts`: TypeScript interfaces.
    -   `mock-data.ts`: Static data for demo.

## Data Flow

1.  **Mock Data:** Data is currently served statically from `src/lib/mock-data.ts`.
2.  **State Management:** Pages fetch/import data and pass it down to components as props.
3.  **Client Components:** Charts and interactive elements use `"use client"` to render in the browser.

## Component Diagram

```mermaid
graph TD
    Layout --> Header
    Layout --> MainContent
    MainContent --> DashboardPage
    MainContent --> CampaignsPage
    MainContent --> AttributionPage

    DashboardPage --> FilterBar
    DashboardPage --> KPICard
    DashboardPage --> TrendChart
    DashboardPage --> FunnelChart
    DashboardPage --> ABTestTable

    CampaignsPage --> CampaignTable
    AttributionPage --> ChannelBarChart
    AttributionPage --> AttributionTable
```
