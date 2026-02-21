.PHONY: install dev test lint format clean check

VENV = .venv
PYTHON = $(VENV)/bin/python
PIP = $(VENV)/bin/pip

install:
	python3 -m venv $(VENV)
	$(PIP) install --upgrade pip
	$(PIP) install aiohttp pytest pytest-asyncio pytest-aiohttp ruff black mypy python-dotenv Jinja2

dev:
	$(PYTHON) -m src.main

test:
	$(PYTHON) -m pytest

lint:
	$(PYTHON) -m ruff check .
	$(PYTHON) -m mypy .

format:
	$(PYTHON) -m ruff check --fix .
	$(PYTHON) -m black .

check: lint test

clean:
	rm -rf $(VENV)
	find . -type d -name "__pycache__" -exec rm -rf {} +
