.PHONY: install test lint format clean

install:
	pip install -e ".[dev]"

test:
	pytest tests/

lint:
	ruff check .
	black --check .
	mypy src/

format:
	black .
	ruff check --fix .

clean:
	rm -rf build/ dist/ *.egg-info .pytest_cache .coverage .mypy_cache .ruff_cache __pycache__
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
