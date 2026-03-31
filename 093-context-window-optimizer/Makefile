.PHONY: install lint format test run typecheck clean dev

install:
	pip install -r requirements.txt

lint:
	ruff check .

format:
	ruff format .

typecheck:
	mypy src tests

test:
	pytest tests

clean:
	rm -rf .pytest_cache .ruff_cache __pycache__ .mypy_cache

dev:
	python -m src.main --help

run: dev
