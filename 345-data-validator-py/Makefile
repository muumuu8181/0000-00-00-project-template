.PHONY: install test lint format clean

install:
	pip install -e .

test: install
	pytest

lint: install
	ruff check .
	ruff format --check .
	mypy .

format: install
	ruff check --fix .
	ruff format .

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache build dist *.egg-info
