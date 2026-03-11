.PHONY: install test lint format dev clean

install:
	pip install -r requirements.txt

test:
	PYTHONPATH=. pytest

lint:
	ruff check .
	mypy src

format:
	ruff check . --fix
	ruff format .

dev:
	# Assuming there's a dev command or script, but for now we'll just run lint and test
	make lint && make test

clean:
	rm -rf .pytest_cache
	rm -rf .ruff_cache
	rm -rf .mypy_cache
	rm -rf __pycache__
