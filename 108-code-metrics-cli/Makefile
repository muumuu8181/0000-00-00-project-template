.PHONY: install test lint format clean check

install:
	pip install .
	pip install -e .[dev] || pip install -r requirements-dev.txt || echo "No dev requirements found, installing basics"
	pip install pytest pytest-mock ruff mypy

test:
	pytest tests/

lint:
	ruff check .
	mypy .

format:
	ruff check --fix .
	ruff format .

check: lint test

clean:
	rm -rf build/
	rm -rf dist/
	rm -rf *.egg-info
	find . -name "__pycache__" -type d -exec rm -rf {} +
	find . -name "*.pyc" -delete
