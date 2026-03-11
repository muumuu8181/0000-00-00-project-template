install:
	pip install -e ".[dev]"

lint:
	ruff check .
	mypy .

format:
	ruff check --fix .
	black .

test:
	pytest

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache __pycache__ src/__pycache__ tests/__pycache__
