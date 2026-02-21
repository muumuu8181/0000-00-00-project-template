.PHONY: install test lint format clean

install:
	pip install -r requirements.txt
	pip install -r requirements-test.txt

test:
	pytest

lint:
	ruff check .
	black --check .
	mypy src

format:
	black .
	ruff check --fix .

clean:
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -rf build
	rm -rf dist
	rm -rf *.egg-info
	find . -type d -name "__pycache__" -exec rm -rf {} +
