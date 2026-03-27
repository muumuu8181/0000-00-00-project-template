.PHONY: install test lint format clean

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

clean:
	rm -rf __pycache__
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -rf dist
	rm -rf build
	find . -type d -name "__pycache__" -exec rm -rf {} +
