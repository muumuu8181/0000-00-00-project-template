.PHONY: install lint format test clean run help

PYTHON := python3
PIP := $(PYTHON) -m pip

install:
	$(PIP) install -r requirements.txt

lint:
	$(PYTHON) -m ruff check src tests
	$(PYTHON) -m mypy src tests

format:
	$(PYTHON) -m ruff format src tests

test:
	PYTHONPATH=. $(PYTHON) -m pytest tests -v

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -name "*.pyc" -delete

run:
	PYTHONPATH=. $(PYTHON) -m src.main

help:
	@echo "Available commands:"
	@echo "  install  - Install dependencies"
	@echo "  lint     - Run linting (ruff, mypy)"
	@echo "  format   - Format code (ruff)"
	@echo "  test     - Run tests (pytest)"
	@echo "  clean    - Clean up build artifacts"
	@echo "  run      - Run the application"
