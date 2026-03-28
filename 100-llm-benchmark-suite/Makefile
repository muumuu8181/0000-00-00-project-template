.PHONY: test lint format dev clean

test:
	python -m pytest tests/

lint:
	python -m ruff check src tests
	python -m mypy src tests

format:
	python -m black src tests
	python -m ruff check --fix src tests

dev:
	python -m src.main

clean:
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -rf __pycache__
	find . -type d -name "__pycache__" -exec rm -rf {} +
