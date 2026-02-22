# Architecture

## Components

- **Pages**:
    - `src/app/page.tsx`: Main dashboard.
- **Components**:
    - `DeploymentChart`: Visualization of deployment history using Recharts.
    - `DeploymentStats`: Key metrics display.
    - `ui`: Reusable UI components (Card, Button).
- **Data**:
    - `src/lib/data.ts`: Mock data source.

## Data Flow

1.  `page.tsx` fetches data from `src/lib/data.ts`.
2.  Data is passed to `DeploymentChart` and `DeploymentStats`.
3.  User interactions (filtering, etc.) update the state and refresh the view.

## Tech Stack

- Next.js 15
- React 19
- Tailwind CSS
- Recharts
- Playwright
