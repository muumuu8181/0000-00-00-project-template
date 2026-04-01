# Makefile

.PHONY: install format lint test clean

install:
	pip install .[dev]

format:
	ruff format src tests

lint:
	ruff check src tests
	mypy src tests

test:
	pytest tests

clean:
	rm -rf __pycache__
	rm -rf .pytest_cache
	rm -rf .ruff_cache
	rm -rf .mypy_cache
	rm -rf dist
	rm -rf build
	rm -rf *.egg-info
