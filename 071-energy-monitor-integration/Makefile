.PHONY: install test lint format clean

install:
	pip install -e ".[dev]"

test:
	pytest tests

lint:
	ruff check src tests
	mypy src tests

format:
	ruff format src tests

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache build dist *.egg-info
