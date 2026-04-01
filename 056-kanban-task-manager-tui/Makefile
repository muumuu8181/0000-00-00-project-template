.PHONY: install dev test lint format clean check

# Install dependencies
install:
	pip install -e .[dev]

# Run the application in development mode
dev:
	textual run src/kanban_tui/tui/app.py

# Run tests
test:
	pytest tests/

# Run linting (ruff, black check, mypy)
lint:
	ruff check .
	black --check .
	mypy src/

# Format code
format:
	ruff check . --fix
	black .

# Clean build artifacts
clean:
	rm -rf .pytest_cache
	rm -rf .ruff_cache
	rm -rf .mypy_cache
	rm -rf __pycache__
	find . -type d -name "__pycache__" -exec rm -rf {} +

# Comprehensive check (lint + test)
check: lint test
