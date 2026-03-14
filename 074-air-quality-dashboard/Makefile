.PHONY: install test lint format dev clean check

# Environment setup
install:
	pip install -r requirements.txt

# Development
dev:
	PYTHONPATH=. python3 -m src.dashboard.app

# Testing
test:
	PYTHONPATH=. pytest tests/ -v

# Code Quality
lint:
	ruff check .
	mypy src/ tests/ --ignore-missing-imports

format:
	black .
	ruff check --fix .

check: lint test

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
