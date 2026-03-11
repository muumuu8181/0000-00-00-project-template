.PHONY: install test lint format run check

install:
	pip install -r requirements.txt

test:
	PYTHONPATH=. pytest tests

lint:
	ruff check .
	mypy src tests
	black --check .

format:
	black .
	ruff check --fix .

run:
	PYTHONPATH=. uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

check: lint test
