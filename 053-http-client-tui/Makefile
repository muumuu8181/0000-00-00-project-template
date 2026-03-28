.PHONY: install format lint test dev

install:
	pip install -r requirements.txt

format:
	ruff format .
	ruff check --fix .

lint:
	ruff check .
	mypy src tests

test:
	pytest

dev:
	PYTHONPATH=. textual run src/tui.py
