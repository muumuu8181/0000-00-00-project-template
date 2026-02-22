# Architecture

## Component Structure

```mermaid
graph TD
    RootLayout --> Dashboard[Dashboard Page]
    RootLayout --> EndpointDetail[Endpoint Detail Page]

    Dashboard --> EndpointList[Endpoint List Component]
    Dashboard --> AddEndpointForm[Add Endpoint Form]

    EndpointDetail --> LatencyChart[Latency Chart Component]
    EndpointDetail --> MetricCards[Metric Summary Cards]
```

## Data Flow

1.  **Backend (Next.js Route Handlers):**
    -   `src/lib/store.ts`: In-memory singleton store (simulating a database).
    -   `GET /api/endpoints`: Fetch all monitored endpoints.
    -   `POST /api/endpoints`: Add a new endpoint to monitor.
    -   `DELETE /api/endpoints/[id]`: Remove an endpoint.
    -   `GET /api/metrics?endpointId=...`: Fetch time-series latency data.

2.  **Frontend (React Server Components + Client Components):**
    -   **Server Components** (`page.tsx`) fetch initial data from the store directly or via API.
    -   **Client Components** (`latency-chart.tsx`, forms) handle interactivity and client-side rendering of charts.

## Directory Structure

-   `src/app`: Next.js App Router pages and API routes.
-   `src/components`: UI components (charts, forms, shared UI).
-   `src/lib`: Utilities, types, and the data store.
-   `tests/e2e`: Playwright test suites.
