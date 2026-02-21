.PHONY: install dev test lint format check

install:
	pip install -r requirements.txt
	pip install -r requirements-dev.txt

dev:
	uvicorn src.main:app --reload --port 8000

test:
	pytest tests/

lint:
	ruff check .
	black --check .
	mypy src/ tests/

format:
	black .
	ruff check --fix .

check: lint test
