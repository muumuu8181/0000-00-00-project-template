.PHONY: install test lint format clean

install:
	pip install -r requirements.txt

test:
	PYTHONPATH=. pytest tests/ -v --cov=src

lint:
	ruff check src tests
	PYTHONPATH=. mypy src tests

format:
	ruff format src tests

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
