.PHONY: install test lint format clean run dev

install:
	pip install -r requirements.txt

test:
	PYTHONPATH=. pytest tests/

lint:
	ruff check .
	mypy . --ignore-missing-imports

format:
	black .
	ruff check . --fix

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache

run:
	python3 -m src.main

dev:
	textual run --dev src/main.py
