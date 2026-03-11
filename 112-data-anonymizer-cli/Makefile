.PHONY: install test lint format clean

install:
	pip install -e .
	pip install pytest pytest-cov ruff mypy black types-PyYAML

test:
	pytest

lint:
	ruff check .
	mypy src

format:
	black src tests
	ruff check . --fix

clean:
	rm -rf .pytest_cache
	rm -rf .ruff_cache
	rm -rf .mypy_cache
	rm -rf build
	rm -rf dist
	rm -rf *.egg-info
