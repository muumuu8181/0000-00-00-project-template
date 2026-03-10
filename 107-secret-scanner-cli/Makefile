.PHONY: install test lint format typecheck verify

install:
	pip install .
	pip install -e ".[dev]" || pip install pytest ruff mypy

test:
	pytest tests/ -v

lint:
	ruff check src/ tests/
	ruff format --check src/ tests/

format:
	ruff format src/ tests/
	ruff check --fix src/ tests/

typecheck:
	mypy src/ tests/

verify: lint typecheck test
