.PHONY: install test lint format typecheck clean

install:
	pip install -e ".[dev]"

test:
	pytest

lint:
	ruff check .
	black --check .

format:
	black .
	ruff check --fix .

typecheck:
	mypy src tests

clean:
	rm -rf build dist *.egg-info .pytest_cache .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
