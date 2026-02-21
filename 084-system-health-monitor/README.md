# System Health Monitor (Raycast Extension)

Real-time CPU, memory, disk, and battery stats in the Raycast menu bar.

## Features

- **Real-time Monitoring**:
    - CPU Usage (%)
    - Memory Usage (Used/Total)
    - Disk Usage (Used/Total for `/`)
    - Battery Level (%) and State
- **Sparklines**: Visualize historical data directly in the menu.
- **Configurable**: Set thresholds for notifications and polling interval.
- **Notifications**: Alerts when thresholds are crossed.

## Prerequisites

- macOS
- Raycast
- Node.js 18+

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run development server:
    ```bash
    npm run dev
    ```

## Development

- `make test`: Run unit tests (Vitest).
- `make lint`: Run linter (ESLint).
- `make build`: Build the extension.

## License

MIT
