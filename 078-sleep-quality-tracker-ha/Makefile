.PHONY: install test lint format check clean dev

install:
	python3 -m pip install -e .[dev]

test:
	pytest

lint:
	ruff check .
	black --check .

format:
	ruff check --fix .
	black .

check:
	mypy src tests

dev:
	python3 src/main.py

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache build dist src/*.egg-info
