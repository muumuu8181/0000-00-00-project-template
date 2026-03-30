.PHONY: install lint format test run clean dev

VENV := .venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip
RUFF := $(VENV)/bin/ruff
MYPY := $(VENV)/bin/mypy
PYTEST := $(VENV)/bin/pytest

install:
	python3 -m venv $(VENV)
	$(PIP) install -r requirements.txt

lint:
	$(RUFF) check .
	$(RUFF) format --check .
	$(MYPY) src

format:
	$(RUFF) check --fix .
	$(RUFF) format .

test:
	$(PYTEST) -v

run:
	$(PYTHON) -m src.app

dev: run

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache $(VENV)
