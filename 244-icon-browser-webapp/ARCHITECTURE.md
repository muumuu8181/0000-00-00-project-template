# Architecture & Design

This application is a Single Page Application (SPA) built with Next.js 15 App Router.

## Component Overview

### Root Layout (`src/app/layout.tsx`)
- Provides global styles (Tailwind CSS).
- Handles font loading (Inter).
- Wraps the entire application.

### Home Page (`src/app/page.tsx`)
- **State Manager**: Holds the application state:
  - `search`: string (user input)
  - `category`: string (dropdown: 'all', 'lucide', 'heroicons', 'phosphor')
  - `size`: number (slider: 12-96px)
- **UI Composition**: Renders the Header (Input, Select, Slider) and the `IconGrid`.

### Icon Grid (`src/components/icon-grid.tsx`)
- **Rendering**: Displays the grid of `IconCard` components.
- **Data Handling**: Accepts the full list of icons via props (`ALL_ICONS`).
- **Filtering Logic**: Filters icons based on `search` and `category` props using `useMemo` for performance.
- **Pagination**: Implements a simple "Load More" mechanism to limit initial render to 60 items, preventing DOM overload.

### Icon Card (`src/components/icon-card.tsx`)
- **Icon Rendering**: Renders the specific icon component (Lucide/Heroicons/Phosphor) dynamically.
- **Interaction**:
  - Handles "Copy JSX/SVG/Name" using `navigator.clipboard`.
  - Handles "Download SVG" by creating a temporary Blob and triggering a download.
- **Ref Access**: Uses `useRef` to access the rendered SVG element for extraction.

### Data Layer (`src/lib/icons.ts`)
- **Aggregation**: Imports all icons from `lucide-react`, `@heroicons/react`, and `@phosphor-icons/react`.
- **Normalization**: Standardizes icon data into a common `IconData` interface:
  ```typescript
  interface IconData {
    id: string;
    name: string;
    originalName: string;
    library: 'lucide' | 'heroicons' | 'phosphor';
    component: ElementType;
  }
  ```
- **Optimization**: Uses static creation at module level. Note: This results in a large bundle size, acceptable for an "Icon Browser" tool where users expect access to all icons offline/client-side.

## Testing Strategy

- **E2E Testing (Playwright)**: Verifies critical user flows:
  - Page load.
  - Search functionality.
  - Category filtering.
  - Copy to clipboard (mocked/verified via UI feedback).
  - Download trigger.
  - Responsiveness (mobile/desktop viewports).

## Deployment

- **Next.js Build**: Compiles to static assets and serverless functions (or static export).
- **CI/CD**: GitHub Actions runs linting, type checking, building, and testing on every push.
