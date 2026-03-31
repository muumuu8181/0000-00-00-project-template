# Comment System API

## Overview
This project implements a robust, threaded comment system API using TypeScript, Express, and SQLite. It features nested replies, authentication, voting, reporting, soft deletion, rate limiting, and mention notifications.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd 152-comment-system-api
    ```

2.  **Install dependencies:**
    ```bash
    make install
    # or
    npm install
    ```

3.  **Configuration:**
    Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
    Edit `.env` to set your desired configuration (e.g., `JWT_SECRET`).

4.  **Database Setup:**
    Run migrations to initialize the SQLite database:
    ```bash
    npm run migrate
    ```

## Usage

### Running the Server

-   **Development Mode:**
    ```bash
    make dev
    # or
    npm run dev
    ```

-   **Production Build & Run:**
    ```bash
    make build
    npm start
    ```

### API Endpoints

#### Authentication
-   `POST /api/auth/register`: Register a new user.
    -   Body: `{ "username": "user", "password": "password" }`
-   `POST /api/auth/login`: Login and receive a JWT.
    -   Body: `{ "username": "user", "password": "password" }`

#### Comments
-   `GET /api/comments`: Retrieve all comments in a threaded structure.
-   `POST /api/comments`: Post a new comment.
    -   Headers: `Authorization: Bearer <token>`
    -   Body: `{ "content": "Hello world", "parent_id": 123 (optional) }`
-   `PUT /api/comments/:id`: Update a comment (author only).
    -   Headers: `Authorization: Bearer <token>`
    -   Body: `{ "content": "Updated content" }`
-   `DELETE /api/comments/:id`: Soft delete a comment (author only).
    -   Headers: `Authorization: Bearer <token>`

#### Interactions
-   `POST /api/comments/:id/vote`: Upvote or downvote a comment.
    -   Headers: `Authorization: Bearer <token>`
    -   Body: `{ "value": 1 }` (1 for upvote, -1 for downvote)
-   `POST /api/comments/:id/report`: Report a comment.
    -   Headers: `Authorization: Bearer <token>`
    -   Body: `{ "reason": "Spam" }`

## Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "alice", "password": "securepassword"}'
```

### Post Comment
```bash
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"content": "This is a threaded comment!"}'
```

## Configuration

Configuration is managed via environment variables in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | The port the server listens on | `3000` |
| `JWT_SECRET` | Secret key for signing JWTs | `dev_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `24h` |
| `DB_PATH` | Path to the SQLite database file | `comments.db` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window duration (ms) | `900000` (15m) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per user per window | `100` |

## Architecture

The system uses a layered architecture:
-   **Controllers**: Handle HTTP requests and responses.
-   **Services**: Contain business logic (Auth, Comment, Vote).
-   **DAO/DB**: Direct database interactions using `better-sqlite3`.
-   **Middleware**: Handles cross-cutting concerns like Auth and Rate Limiting.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.

## License

MIT
