# Marketing Analytics Dashboard

A comprehensive dashboard for tracking marketing campaigns, conversion funnels, channel attribution, and A/B test results.

## Setup

1.  **Install dependencies:**
    ```bash
    make install
    ```

2.  **Run development server:**
    ```bash
    make dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

3.  **Run tests:**
    ```bash
    make test
    ```

## Environment Variables

Copy `.env.example` to `.env` (optional for local dev as mock data is used).

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Features

-   **Campaign Analytics:** Track active and past campaigns with ROI metrics.
-   **Conversion Funnels:** Visual funnel analysis using Recharts.
-   **Channel Attribution:** Breakdown of conversions by channel.
-   **A/B Testing:** Results table with statistical confidence.
-   **Interactive Filtering:** Date range filtering (mocked).

## Tech Stack

-   **Frontend:** Next.js 15 (App Router), React 19, TypeScript
-   **Styling:** Tailwind CSS, clsx, tailwind-merge
-   **Charts:** Recharts
-   **Icons:** Lucide React
-   **Testing:** Playwright
