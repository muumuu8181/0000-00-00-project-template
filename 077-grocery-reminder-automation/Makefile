.PHONY: install dev test lint format

install:
	pip install -r requirements.txt
	pip install -r requirements-dev.txt

dev:
	uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

test:
	PYTHONPATH=. pytest tests/

lint:
	ruff check .
	black --check .
	mypy .

format:
	black .
	ruff check --fix .
