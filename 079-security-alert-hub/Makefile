.PHONY: install test lint format dev clean

install:
	pip install -e .[dev]

test:
	PYTHONPATH=. pytest

lint:
	ruff check .
	mypy src

format:
	black .
	ruff check . --fix

dev:
	PYTHONPATH=. flask --app src.app:app run --debug

clean:
	rm -rf __pycache__ .pytest_cache .ruff_cache
	find . -name "*.pyc" -delete
