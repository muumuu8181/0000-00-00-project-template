.PHONY: install test lint format clean check

install:
	pip install -e ".[dev]"

test:
	pytest -v

lint:
	ruff check .
	black --check .
	mypy .

format:
	ruff check --fix .
	black .

clean:
	rm -rf build/ dist/ *.egg-info .pytest_cache .mypy_cache .ruff_cache __pycache__

check: lint test
