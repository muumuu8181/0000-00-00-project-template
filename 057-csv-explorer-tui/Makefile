.PHONY: help install dev test lint format clean

help:
	@echo "Usage: make <target>"
	@echo "  install  Install dependencies"
	@echo "  dev      Run the application in development mode"
	@echo "  test     Run tests"
	@echo "  lint     Run linting and type checking"
	@echo "  format   Run formatting"
	@echo "  clean    Clean up temporary files"

install:
	pip install -e .[dev]

dev:
	textual run --dev src.tui:app

test:
	pytest

lint:
	ruff check .
	mypy .

format:
	ruff format .

clean:
	rm -rf .pytest_cache .mypy_cache dist build *.egg-info
	find . -type d -name "__pycache__" -exec rm -rf {} +
