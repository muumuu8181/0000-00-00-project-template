.PHONY: setup test lint format check clean

setup:
	pip install -e ".[dev]"

test:
	pytest -v --cov=src/http_client tests/

lint:
	ruff check src tests
	mypy src tests

format:
	ruff format src tests
	ruff check --fix src tests

check: format lint test

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache .coverage
	find . -type d -name "__pycache__" -exec rm -rf {} +
	rm -rf build dist *.egg-info
