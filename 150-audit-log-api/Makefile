.PHONY: install test lint run clean

install:
	pip install -e ".[dev]"

test:
	pytest -v --cov=src tests/

lint:
	ruff check .
	black --check .
	mypy src/

format:
	ruff check --fix .
	black .

run:
	uvicorn src.main:app --reload

clean:
	rm -rf __pycache__ .pytest_cache .coverage
