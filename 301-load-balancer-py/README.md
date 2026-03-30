# 301-load-balancer-py

A simple, asynchronous HTTP load balancer implemented in Python using `aiohttp`.

## Features
- **Algorithms**: Round-Robin, Least-Connections.
- **Health Checks**: Periodically checks backend health and removes unhealthy nodes.
- **Configurable**: YAML-based configuration.
- **Async IO**: High performance using Python's `asyncio` and `aiohttp`.

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/301-load-balancer-py.git
cd 301-load-balancer-py

# Install dependencies
pip install .
```

## Usage

1. Create a `config.yaml` file:
   ```yaml
   algorithm: round_robin # or least_connections
   port: 8080
   health_check_interval: 10.0
   health_check_path: /health
   backends:
     - url: http://localhost:8081
     - url: http://localhost:8082
   ```

2. Run the load balancer:
   ```bash
   python -m src.main --config config.yaml
   ```

## Development

```bash
# Install development dependencies
make install

# Run tests
make test

# Run linting
make lint
```

## API

The load balancer acts as a reverse proxy.
- All requests are forwarded to healthy backends.
- Headers are preserved (except hop-by-hop).
- Responses are streamed back to the client.
