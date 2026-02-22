# Calendar and Scheduling API

## Overview
A robust TypeScript-based API for managing calendar events, checking availability, and handling recurring schedules. This project serves as a foundational implementation for a scheduling system, featuring conflict detection, recurring event expansion, and mock email notifications.

## Key Features
- **Event Management**: Create, read events.
- **Conflict Detection**: Prevents double-booking, including recurring events.
- **Recurrence Support**: Handles `DAILY` and `WEEKLY` recurring patterns.
- **Availability Check**: efficiently finds free slots within a given time range.
- **Invite System**: Supports adding attendees and sending mock invitations.

## Installation

1.  Clone the repository and navigate to the directory:
    ```bash
    cd 157-schedule-manager-api
    ```
2.  Install dependencies:
    ```bash
    npm install
    # or
    make install
    ```
3.  Set up environment variables:
    ```bash
    cp .env.example .env
    ```

## Usage

### Development Server
Start the development server with hot-reload:
```bash
npm run dev
# or
make dev
```

### Production Build
Build and start the server:
```bash
npm run build
npm start
# or
make build
```

### Testing
Run the test suite:
```bash
npm test
# or
make test
```

## API Endpoints

### 1. Create Event
**POST** `/api/events`

Creates a new event. Checks for conflicts before creation.

**Request Body:**
```json
{
  "title": "Team Meeting",
  "description": "Weekly sync",
  "start_time": "2023-10-01T10:00:00Z",
  "end_time": "2023-10-01T11:00:00Z",
  "recurrence": "WEEKLY",
  "attendees": ["alice@example.com"]
}
```

### 2. List Events
**GET** `/api/events`

Lists events within a time range. Expands recurring events into instances.

**Query Parameters:**
- `start`: ISO string (default: now)
- `end`: ISO string (default: +7 days)

**Response:**
```json
[
  {
    "id": 1,
    "title": "Team Meeting",
    "start_time": "2023-10-01T10:00:00.000Z",
    "end_time": "2023-10-01T11:00:00.000Z",
    "recurrence": "WEEKLY"
  },
  ...
]
```

### 3. Check Availability
**POST** `/api/events/availability`

Returns free slots within the requested range.

**Request Body:**
```json
{
  "start_time": "2023-10-01T09:00:00Z",
  "end_time": "2023-10-01T17:00:00Z"
}
```

**Response:**
```json
[
  {
    "start": "2023-10-01T09:00:00.000Z",
    "end": "2023-10-01T10:00:00.000Z"
  },
  {
    "start": "2023-10-01T11:00:00.000Z",
    "end": "2023-10-01T17:00:00.000Z"
  }
]
```

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `DB_PATH` | Path to SQLite database file | `./scheduler.sqlite` |

## Architecture

The application follows a layered architecture:
- **Controllers**: Handle HTTP requests and validate inputs using Zod.
- **Services**: Contain business logic (conflict detection, recurrence expansion).
- **Models/DB**: Direct interaction with SQLite database.
- **Middlewares**: Error handling and validation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.
