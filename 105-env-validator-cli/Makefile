.PHONY: install test lint format clean

install:
	pip install -e .[dev]

test:
	pytest

lint:
	ruff check .
	mypy .

format:
	ruff check . --fix
	ruff format .

clean:
	rm -rf build dist *.egg-info .pytest_cache .mypy_cache .ruff_cache __pycache__
