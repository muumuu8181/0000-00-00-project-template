.PHONY: install test lint format dev clean run-cli

install:
	pip install -r requirements.txt

test:
	pytest

lint:
	ruff check .
	black --check .
	mypy .

format:
	ruff check --fix .
	black .

dev:
	uvicorn src.main:app --reload

run-cli:
	python -m src.cli

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache *.pyc
