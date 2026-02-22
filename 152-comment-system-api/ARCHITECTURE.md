# Architecture

## Overview
The system is a RESTful API built with Express.js and TypeScript. It uses SQLite for persistence and JWT for authentication. It follows a layered architecture to separate concerns and ensure maintainability.

## Components

### Database
- **SQLite**: A lightweight, serverless relational database.
- **Better-SQLite3**: A synchronous wrapper for SQLite, providing high performance and ease of use in Node.js.
- **WAL Mode**: Enabled (Write-Ahead Logging) for better concurrency and performance.
- **Schema**: Tables for `users`, `comments`, `votes`, `reports`, and `notifications`.

### API Layer
- **Express**: Handles HTTP requests and routing.
- **Middleware**:
  - `auth`: Verifies JWT tokens and attaches user context to the request.
  - `rate-limit`: Prevents abuse using `rate-limiter-flexible` (IP-based globally, User-based for actions).
  - `validate`: Validates request bodies against Zod schemas.

### Service Layer
- **AuthService**: Manages user registration, login, password hashing (bcrypt), and JWT generation.
- **CommentService**: Handles comment creation, retrieval, updates, and soft deletion. It also parses mentions to trigger notifications.
- **VoteService**: Manages upvotes and downvotes, ensuring users can only vote once per comment (toggle logic).
- **ReportService**: Handles reporting of inappropriate content.

### Threading Logic
Comments are stored using an **Adjacency List** pattern (each comment has a `parent_id` column).
When fetching comments (`GET /api/comments`):
1. The system retrieves all comments (or a paginated subset).
2. A recursive or iterative algorithm builds a nested tree structure in memory (`O(N)` complexity using a Map).
3. Vote scores are calculated dynamically via SQL subqueries during retrieval.

## Data Flow
1. **Request**: Client sends an HTTP request (e.g., `POST /api/comments`).
2. **Middleware**:
   - `rateLimitMiddleware`: Checks if the user/IP has exceeded limits.
   - `authenticate`: Verifies the JWT token.
   - `validate`: Checks if the request body matches the schema.
3. **Controller**: Extracts data from the request and calls the appropriate Service method.
4. **Service**: Executes business logic (e.g., checks parent existence) and interacts with the Database.
5. **DB**: Performs the SQL query using `better-sqlite3`.
6. **Response**: Service returns data, Controller formats it as JSON and sends the response.

## Security
- **Passwords**: Hashed using `bcryptjs` with a salt.
- **JWT**: Stateless authentication signed with a secret key.
- **Rate Limiting**: Dual-layer protection:
  - Global IP-based limit for DDoS protection.
  - User-based limit for authenticated actions to prevent spam.
- **Helmet**: Sets standard HTTP security headers.
- **Input Validation**: Strict validation using `zod` prevents SQL injection (along with parameterized queries) and invalid data entry.
- **CORS**: Configured to allow cross-origin requests (default setup).

## Future Improvements
- **Pagination**: Implement cursor-based pagination for handling large comment threads.
- **Caching**: Use Redis to cache the comment tree structure for read-heavy workloads.
- **Moderation**: Add an admin role and dashboard for reviewing reports and managing content.
- **WebSockets**: Real-time updates for new comments and notifications.
