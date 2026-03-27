.PHONY: install dev test lint format clean check

install:
	pip install -e ".[dev]"

dev:
	uvicorn src.main:app --reload

test:
	PYTHONPATH=. pytest

lint:
	ruff check .
	mypy .

format:
	ruff check . --fix
	ruff format .

check: lint test

clean:
	rm -rf .pytest_cache .mypy_cache .ruff_cache __pycache__ dist build *.egg-info
	find . -type d -name "__pycache__" -exec rm -rf {} +
