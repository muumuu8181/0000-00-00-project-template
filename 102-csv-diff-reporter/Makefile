.PHONY: install test lint format clean

install:
	pip install .[dev]
	pip install pytest ruff mypy pandas-stubs types-requests

test:
	pytest

lint:
	ruff check .
	mypy src tests

format:
	ruff format .

clean:
	rm -rf build dist .pytest_cache .ruff_cache .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
