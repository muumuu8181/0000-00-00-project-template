# User Analytics Dashboard

A modern analytics dashboard for monitoring user behavior, retention, session duration, and demographics. Built with Next.js 15, Recharts, Tailwind CSS, and Playwright.

## Features

- **Conversion Funnel**: Visualize user drop-off at each stage.
- **Retention Cohorts**: Analyze user retention over weeks.
- **Session Duration**: Histogram of session lengths.
- **Geographic Distribution**: Top countries by user count.
- **Interactive Time Range Filter**: Simulate data changes (Mock Data).

## Setup & Usage

1. **Install Dependencies**
   ```bash
   make install
   ```

2. **Run Development Server**
   ```bash
   make dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Run Tests (E2E)**
   ```bash
   make test
   ```
   This will install Playwright browsers and run the test suite.

4. **Build for Production**
   ```bash
   make build
   ```

## Environment Variables

Copy `.env.example` to `.env` if needed (default works fine).
```bash
cp .env.example .env
```

## Screenshots

*(Screenshots would go here)*

- **Dashboard Overview**: Main view with all charts.
- **Filter Interaction**: Shows data updating when changing time range.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details.

## License

MIT
