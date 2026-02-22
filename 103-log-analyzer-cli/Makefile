.PHONY: install test lint format check typecheck

install:
	pip install -e .
	pip install pytest ruff mypy

test:
	pytest

lint:
	ruff check .

format:
	ruff format .

typecheck:
	mypy src

check: lint typecheck test
