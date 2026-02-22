# Config Server API

## 1. Overview
A Centralized Config Server for microservices. It stores configurations per service and environment, maintains version history, supports rollback, and pushes updates to connected clients via Server-Sent Events (SSE).

Key Features:
- **Centralized Storage**: Manage configs for multiple services and environments (e.g., dev, staging, prod).
- **Versioning**: Automatic versioning of configuration changes.
- **Rollback**: Easy rollback to any previous version.
- **Real-time Updates**: Push-on-change notifications using SSE.
- **Validation**: Ensures configurations are valid JSON or YAML.

## 2. Installation

### Prerequisites
- Python 3.10+
- pip

### Steps
1. Clone the repository.
2. Navigate to the directory:
   ```bash
   cd 149-config-server-api
   ```
3. Install dependencies:
   ```bash
   make install
   ```
4. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

## 3. Usage

### Running the Server
```bash
make run
```
The server will start at `http://0.0.0.0:8000`.

### API Documentation
Once running, visit `http://localhost:8000/docs` for the interactive Swagger UI.

### Commands
- `make install`: Install dependencies.
- `make lint`: Run linters (ruff, mypy).
- `make format`: Format code.
- `make test`: Run tests.
- `make run`: Start the development server.

## 4. Examples

### Create/Update Config
```bash
curl -X POST "http://localhost:8000/configs/my-service/production" \
     -H "Content-Type: application/json" \
     -d '{"config_data": "log_level: INFO\nretries: 3"}'
```

### Get Current Config
```bash
curl "http://localhost:8000/configs/my-service/production"
```

### Get Version History
```bash
curl "http://localhost:8000/configs/my-service/production/history"
```

### Rollback
Rollback to version 1:
```bash
curl -X POST "http://localhost:8000/configs/my-service/production/rollback/1"
```

### Listen for Updates (SSE)
```bash
curl -N "http://localhost:8000/configs/my-service/production/events"
```

## 5. Configuration

Configuration is managed via environment variables (see `.env.example`).

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | Database connection string | `sqlite+aiosqlite:///./config_server.db` |
| `HOST` | Server host | `0.0.0.0` |
| `PORT` | Server port | `8000` |

## 6. Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design and component diagrams.

### Components
- **FastAPI**: Web framework for API and SSE.
- **SQLAlchemy + aiosqlite**: Async ORM and database driver.
- **Pydantic**: Data validation and serialization.
- **Broadcaster**: In-memory event broadcaster for SSE.
