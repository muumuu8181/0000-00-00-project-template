.PHONY: test lint format dev install clean

install:
	pip install -e ".[dev]"

test:
	PYTHONPATH=. pytest tests/ -v

lint:
	ruff check .
	mypy src/

format:
	ruff check . --fix
	black .

dev:
	# Running the CLI in a development mode (example command)
	python -m src.main --help

clean:
	rm -rf .pytest_cache
	rm -rf .ruff_cache
	rm -rf .mypy_cache
	rm -rf build
	rm -rf dist
	find . -type d -name "__pycache__" -exec rm -rf {} +
