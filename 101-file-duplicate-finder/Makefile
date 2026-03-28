.PHONY: install test lint format clean check

install:
	pip install -e ".[dev]"

test:
	pytest tests/

lint:
	ruff check .
	mypy .

format:
	ruff check --fix .
	ruff format .

clean:
	rm -rf build/ dist/ *.egg-info .pytest_cache .mypy_cache .ruff_cache __pycache__
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete

check: format lint test
