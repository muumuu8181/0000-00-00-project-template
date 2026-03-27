# Architecture

## Overview
This project is built using Node.js, Express, and TypeScript. It utilizes SQLite for persistent storage and date-fns for time-related calculations.

## Directory Structure
```
src/
  controllers/      # Handle HTTP requests
  services/         # Business logic (Conflict checks, Recurrence expansion)
  routes/           # API Endpoint definitions
  db/               # Database connection and schema
  models/           # TypeScript interfaces
  schemas/          # Zod validation schemas
  middlewares/      # Error handling, validation
  utils/            # Helper functions
  app.ts            # App configuration
  server.ts         # Server entry point
```

## Core Components

### 1. Database Layer (`src/db`)
- Uses `sqlite3` driver with `sqlite` wrapper for async/await support.
- Initializes schema automatically on startup if the database file is missing.
- Schema consists of two main tables: `events` and `invites`.

### 2. Service Layer (`src/services`)
- **EventService**: The heart of the application.
  - `createEvent`: Detects conflicts by fetching potentially overlapping events and expanding recurring ones.
  - `getEvents`: Retrieves events and expands recurring rules (`DAILY`, `WEEKLY`) into instances within the requested time window.
  - `checkAvailability`: Calculates free slots by subtracting busy intervals from the requested range.
- **NotificationService**: Handles sending mock email invites. Designed to be easily swapped with a real email provider.
- **Jobs (`src/jobs`)**: Scheduled tasks running via `node-cron`.
  - `reminders.ts`: Runs every minute to check for upcoming events and send reminder notifications.

### 3. API Layer (`src/controllers`, `src/routes`)
- **Controllers**: Thin layer that delegates logic to services.
- **Validation**: Uses `zod` schemas to validate request bodies and query parameters before they reach the controller.
- **Error Handling**: Centralized error middleware captures exceptions and returns appropriate HTTP status codes (e.g., 409 Conflict).

## Design Decisions

### Recurring Events
Recurrence is handled by storing a simple rule string (`DAILY`, `WEEKLY`) in the database. When querying for events or checking conflicts, the system dynamically expands these rules into concrete event instances within the target time range. This avoids storing infinite future events in the database while allowing for flexible querying.

### Conflict Detection
Conflict detection logic accounts for both standard and recurring events. When a new event is proposed:
1. The system identifies a "check window" (e.g., next 3 months for recurring events).
2. It fetches all existing recurring events and any standard events in that window.
3. It expands all recurring events into instances.
4. It checks for time overlaps between the proposed event instances and existing busy slots.

### Data Validation
Zod is used for runtime validation to ensure type safety extends from the API input to the application logic. Strict ISO 8601 date validation is enforced.
