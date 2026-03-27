# LLM Cost Tracker

A local proxy server to track LLM API usage and costs per project in real-time. It intercepts requests to providers like OpenAI, logs token usage, calculates costs, and enforces budget limits.

## Features

- **Project-based Tracking**: Buckets usage by project ID.
- **Budget Enforcement**: Rejects requests if a project's budget is exceeded.
- **Cost Calculation**: Estimates costs based on token usage (configurable rates).
- **Rich CLI**: View real-time usage stats in the terminal.
- **FastAPI Proxy**: Drop-in replacement for OpenAI client `base_url`.

## Setup

1.  **Clone & Install**:
    ```bash
    cd 096-llm-cost-tracker
    make install
    ```

2.  **Configuration**:
    ```bash
    cp .env.example .env
    # Edit .env with your provider keys
    ```

3.  **Run Server**:
    ```bash
    make dev
    ```

## Usage

### 1. Create a Project (CLI)

Use the CLI to create a project before making requests.

```bash
# List existing projects
python -m llm_cost_tracker.cli list

# Create a new project
python -m llm_cost_tracker.cli create --name "my-cool-app" --budget 5.0
```

### 2. Configure Client

Point your OpenAI client to the local proxy:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="sk-...", # Your real OpenAI key (or set in proxy env)
    default_headers={"X-Project-Name": "my-cool-app"}
)

response = client.chat.completions.create(
    model="gpt-3.5-turbo",
    messages=[{"role": "user", "content": "Hello!"}]
)
print(response.choices[0].message.content)
```

### 3. Check Usage

Run `list` again to see updated spend.

```bash
python -m llm_cost_tracker.cli list
```

## Development

-   **Test**: `make test`
-   **Lint**: `make lint`
-   **Format**: `make format`
