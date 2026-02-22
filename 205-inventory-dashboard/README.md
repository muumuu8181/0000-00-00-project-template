# Inventory Dashboard

A Next.js 15 application for managing inventory, tracking stock levels, and viewing transaction history.

## Features
- **Dashboard**: Overview of total products, low stock alerts, and inventory value.
- **Inventory**: CRUD operations for products.
- **Transactions**: History of stock movements (IN/OUT/ADJUST).
- **Alerts**: Visual indicators for low stock items.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via `better-sqlite3`)
- **Testing**: Playwright (E2E)

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run development server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

3.  **Run tests**:
    ```bash
    npx playwright install --with-deps
    npm test
    # or
    make test
    ```

## Environment Variables
Copy `.env.example` to `.env` if you need to customize the database path.

```bash
DB_PATH=inventory.sqlite
PORT=3000
```

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md) for details.

## License
MIT
