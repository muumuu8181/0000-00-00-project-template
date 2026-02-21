.PHONY: test lint format typecheck install

install:
	pip install -r requirements.txt

test:
	PYTHONPATH=src pytest tests

lint:
	ruff check src tests
	black --check src tests

format:
	black src tests

typecheck:
	mypy src tests
