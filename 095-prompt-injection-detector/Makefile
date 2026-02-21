.PHONY: install lint format test run clean

install:
	python3 -m pip install -e ".[dev]"

lint:
	python3 -m ruff check .
	python3 -m mypy src

format:
	python3 -m ruff check --fix .
	python3 -m black .

test:
	python3 -m pytest -v

run:
	python3 -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8000

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +
	find . -type d -name ".mypy_cache" -exec rm -rf {} +
	rm -rf .ruff_cache
