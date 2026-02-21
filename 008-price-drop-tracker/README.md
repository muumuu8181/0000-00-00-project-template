# Price Drop Tracker

A Chrome Extension that tracks product prices across e-commerce sites, stores price history locally using IndexedDB, alerts on price drops, and displays a price chart overlay on product pages.

## Features

- **Price Tracking**: Automatically detects and stores prices from product pages.
- **History**: Maintains a local history of prices for tracked products.
- **Alerts**: Notifies the user when a price drops below a threshold.
- **Visual**: Injects a Chart.js graph onto the product page showing price history.

## Tech Stack

- **TypeScript**: Strictly typed implementation.
- **IndexedDB**: Local storage for price history (using `idb` wrapper).
- **Chrome Alarms API**: For periodic price checking (background script).
- **Chart.js**: For visualizing price trends.
- **Vite**: Build tool for the extension.
- **Vitest**: Testing framework.

## Setup & Installation

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Build the Extension**:
    ```bash
    npm run build
    # or
    make build
    ```
    The output will be in the `dist/` directory.

3.  **Load in Chrome**:
    - Open `chrome://extensions/`.
    - Enable "Developer mode".
    - Click "Load unpacked".
    - Select the `dist/` directory from this project.

## Development

- **Run Tests**:
    ```bash
    make test
    # or
    npm run test
    ```

- **Watch Mode**:
    ```bash
    make dev
    # or
    npm run dev
    ```

## Project Structure

- `src/`: Source code.
  - `background/`: Background service worker (alarms, notifications).
  - `content/`: Content scripts (DOM scraping, Chart injection).
  - `popup/`: Extension popup UI.
  - `storage/`: IndexedDB interaction layer.
  - `utils/`: Shared utilities (price parsing).
- `tests/`: Unit and integration tests.
- `.github/workflows/`: CI configuration.

## License

MIT
