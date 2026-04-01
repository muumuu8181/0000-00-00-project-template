# 248-crm-lite-webapp

A lightweight CRM application built with Next.js 15, TypeScript, Tailwind CSS, and SQLite.

## Features

- **Contact Management:** Create, edit, delete contacts.
- **Deal Pipeline:** Kanban board for managing deals through stages (New, Qualified, Negotiation, Won, Lost).
- **Dashboard:** Overview of sales performance and recent activities.
- **Responsive Design:** Mobile-friendly layout.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** SQLite (via Prisma ORM)
- **Drag & Drop:** dnd-kit
- **Testing:** Playwright (E2E)

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Database Setup:**
    ```bash
    npx prisma generate
    npx prisma migrate dev
    npx prisma db seed # Optional: seed with sample data
    ```

3.  **Run Development Server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

## Testing

Run E2E tests with Playwright:

```bash
npx playwright test
```

## Screenshots

- **Dashboard:** Shows total revenue, active deals, and recent contacts.
- **Contacts:** List of contacts with search and actions.
- **Deals:** Kanban board with drag-and-drop functionality.
