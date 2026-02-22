# Meeting Notes Webapp

A web application to create meetings, take notes, and assign action items.

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Copy `.env.example` to `.env`.
    ```bash
    cp .env.example .env
    ```
    Ensure `DATABASE_URL` is set to `file:./dev.db` (or your preferred SQLite location).

3.  **Database Setup**
    Initialize the SQLite database.
    ```bash
    npx prisma db push
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

## Usage

-   **Dashboard**: View upcoming and past meetings. create new ones.
-   **Meeting Detail**: Click on a meeting to view details.
    -   **Notes**: Add rich notes for the meeting.
    -   **Action Items**: Add tasks with owners and due dates. Toggle completion status.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details on the component structure and data flow.

## Testing

Run E2E tests with Playwright:

```bash
npx playwright test
```

## Tech Stack

-   **Framework**: Next.js 15 (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **Database**: SQLite (via Prisma)
-   **Testing**: Playwright
