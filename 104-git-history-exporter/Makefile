.PHONY: install test lint format clean check

install:
	pip install -r requirements.txt

test:
	pytest

lint:
	ruff check .
	black --check .
	mypy .

format:
	black .
	ruff check --fix .

check: lint test

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
