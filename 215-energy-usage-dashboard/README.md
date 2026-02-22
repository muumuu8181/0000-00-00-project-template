# Energy Usage Dashboard

A comprehensive energy monitoring dashboard built with Next.js 15, TypeScript, Tailwind CSS, and Recharts.

## Features

- **Daily/Weekly/Monthly Usage Charts**: Visualize your energy consumption patterns over different timeframes.
- **Cost Estimation**: Real-time cost estimates based on usage.
- **Peak Usage Alerts**: Get notified about high usage or budget overruns.
- **Device-level Breakdown**: See which devices are consuming the most energy.
- **Responsive Design**: Optimized for desktop and mobile devices.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Testing**: Playwright (E2E)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/energy-usage-dashboard.git
    cd 215-energy-usage-dashboard
    ```

2.  Install dependencies:
    ```bash
    make install
    # or
    npm install
    ```

3.  Set up environment variables:
    ```bash
    cp .env.example .env.local
    ```

### Development

Start the development server:

```bash
make dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Building for Production

Build the application:

```bash
make build
# or
npm run build
```

Start the production server:

```bash
npm start
```

### Testing

Run E2E tests with Playwright:

```bash
make test
# or
npx playwright test
```

## Project Structure

- `src/app`: Next.js App Router pages and API routes.
- `src/components`: React components (UI and Dashboard-specific).
- `src/lib`: Utility functions, types, and constants.
- `tests/e2e`: Playwright E2E tests.

## License

MIT
