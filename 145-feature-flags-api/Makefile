.PHONY: install test lint format run

install:
	pip install -e ".[test]"

test:
	pytest tests/ -v

lint:
	ruff check .
	black --check .
	mypy src/

format:
	ruff check --fix .
	black .

run:
	uvicorn feature_flags.main:app --reload
