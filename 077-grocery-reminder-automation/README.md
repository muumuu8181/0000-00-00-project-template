# 077-grocery-reminder-automation

A self-contained grocery inventory management system designed to be used as a Home Assistant Custom Panel.

## Features
- **NFC/Barcode Integration**: Scan items to add or remove from inventory.
- **Low Stock Alerts**: Visual indicators when items fall below a configured threshold.
- **Shopping List**: Automatically suggests items to buy based on current stock levels.
- **Mobile Friendly**: Built with Tailwind CSS for responsive design.

## Tech Stack
- **Backend**: Python (FastAPI) + SQLite (SQLAlchemy)
- **Frontend**: HTML5 + Tailwind CSS + Vanilla JS (No build step required)
- **Deployment**: Docker or direct execution

## Installation

### Prerequisites
- Python 3.9+
- Node.js (optional, for `npm start` convenience)

### Setup
1. Clone the repository.
2. Navigate to `077-grocery-reminder-automation/`.
3. Create a virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```
4. Install dependencies:
   ```bash
   make install
   ```

## Usage

### Development Server
Run the backend server (reloads on changes):
```bash
make dev
# or
npm start
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

### Running Tests
Execute the test suite:
```bash
make test
```

### Linting & Formatting
Check code style:
```bash
make lint
```
Format code:
```bash
make format
```

## Configuration
Copy `.env.example` to `.env` and adjust settings if necessary.
```bash
cp .env.example .env
```

## License
MIT
