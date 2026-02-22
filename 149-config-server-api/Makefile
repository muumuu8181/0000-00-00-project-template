.PHONY: install lint format test run

install:
	pip install -e .[dev]

lint:
	ruff check src tests
	mypy src

format:
	ruff format src tests
	ruff check --fix src tests

test:
	pytest

run:
	uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
