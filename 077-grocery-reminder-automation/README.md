# Grocery Reminder Automation

Track pantry inventory via NFC tags or manual input in HA. Get notifications when staples run low and integrate with a shopping list app.

## Features

- **Inventory Tracking:** Manage pantry items with quantities and minimum thresholds.
- **NFC/Barcode Support:** Scan items to quickly update stock or add new items.
- **Low Stock Alerts:** Easily identify items that need replenishment.
- **Home Assistant Integration:** Designed to run as a Custom Panel in Home Assistant.

## Tech Stack

- **Backend:** Python (FastAPI), SQLite
- **Frontend:** HTML, Tailwind CSS (via CDN)
- **Database:** SQLite

## Setup

### Prerequisites

- Python 3.10+
- Make

### Installation

1.  Clone the repository.
2.  Navigate to the directory:
    ```bash
    cd 077-grocery-reminder-automation
    ```
3.  Install dependencies:
    ```bash
    make install
    ```
4.  Copy environment variables:
    ```bash
    cp .env.example .env
    ```

### Running Locally

To start the development server:

```bash
make dev
# or
npm start
```

Access the application at `http://localhost:8000`.

### Testing

To run the tests:

```bash
make test
```

### Linting & Formatting

To run linting and formatting checks:

```bash
make lint
```
