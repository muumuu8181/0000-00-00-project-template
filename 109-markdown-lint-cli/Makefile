.PHONY: install test lint format clean

install:
	pip install .
	pip install pytest ruff mypy types-PyYAML

test:
	pytest

lint:
	ruff check .
	mypy .

format:
	ruff check --fix .
	ruff format .

clean:
	rm -rf build dist *.egg-info .pytest_cache .ruff_cache .mypy_cache __pycache__
