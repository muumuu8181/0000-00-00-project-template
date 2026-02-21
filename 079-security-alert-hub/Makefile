.PHONY: install dev lint format test

install:
	pip install -r requirements.txt

dev:
	uvicorn src.main:app --reload

lint:
	ruff check .
	mypy src tests

format:
	black .
	ruff check . --fix

test:
	pytest
