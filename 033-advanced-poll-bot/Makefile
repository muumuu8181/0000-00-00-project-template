.PHONY: install test lint format dev clean

install:
	pip install -r requirements.txt

test:
	python3 -m pytest

lint:
	ruff check src tests
	black --check src tests
	python3 -m mypy src

format:
	ruff check --fix src tests
	black src tests

dev:
	python3 -m src.main

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
