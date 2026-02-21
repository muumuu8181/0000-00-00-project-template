.PHONY: install dev test lint format check clean

install:
	pip install -e .
	pip install -e .[dev]

dev:
	uvicorn llm_cost_tracker.main:app --reload

test:
	pytest tests/

lint:
	ruff check .
	mypy src/

format:
	ruff format .

check: lint test

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache
	find . -name "__pycache__" -exec rm -rf {} +
