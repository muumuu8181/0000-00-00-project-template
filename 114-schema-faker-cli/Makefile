.PHONY: all install test lint format clean

all: install test

install:
	pip install -e ".[dev]"

test:
	pytest

lint:
	ruff check .
	mypy .
	black --check .

format:
	black .
	ruff check --fix .

clean:
	rm -rf build dist *.egg-info .pytest_cache .mypy_cache .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
