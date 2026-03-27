# Architecture

## Overview
The Expense Tracker is a Next.js web application built with React, TypeScript, Tailwind CSS, and SQLite. It provides a dashboard for tracking expenses, setting budgets, and visualizing spending habits.

## Component Diagram

```mermaid
graph TD
    Client[Browser] -->|HTTP| Next[Next.js App Router]
    Next -->|API Routes| DB[(SQLite Database)]
    Next -->|SSR/CSR| React[React Components]

    subgraph Frontend
        Page[Dashboard Page]
        Page --> List[ExpenseList]
        Page --> Form[ExpenseForm]
        Page --> Summary[DashboardSummary]
        Page --> Chart[ExpenseChart]
        Page --> PDF[PDFExport]
        Form --> UI[UI Components]
        List --> UI
    end

    subgraph Backend
        API[API Routes]
        API --> Expenses[/api/expenses]
        API --> Categories[/api/categories]
        Expenses --> DB
        Categories --> DB
    end
```

## Data Flow
1.  **Read**: Client fetches data from `/api/expenses` and `/api/categories` on page load.
2.  **Create**: User submits `ExpenseForm`. Client POSTs to `/api/expenses`.
3.  **Update**: User edits an expense. Client PUTs to `/api/expenses/[id]`.
4.  **Delete**: User deletes an expense. Client DELETEs to `/api/expenses/[id]`.
5.  **Validation**: Manual validation in API routes.
6.  **Persistence**: Data is stored in `sqlite.db` using `better-sqlite3` and `drizzle-orm`.

## Database Schema
- **categories**
    - `id`: Integer (PK)
    - `name`: Text (Unique)
    - `monthly_limit`: Real
- **expenses**
    - `id`: Integer (PK)
    - `amount`: Real
    - `description`: Text
    - `date`: Text (ISO8601)
    - `category_id`: Integer (FK -> categories.id)
    - `receipt_path`: Text (Base64 or URL)

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3, Drizzle ORM)
- **Testing**: Playwright
- **Visualization**: Recharts
- **Export**: jsPDF
