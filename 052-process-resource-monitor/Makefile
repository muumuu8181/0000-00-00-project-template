.PHONY: install test lint format run dev

install:
	pip install -r requirements.txt

test:
	pytest tests/

lint:
	ruff check src/ tests/
	ruff format --check src/ tests/
	mypy src/ tests/

format:
	ruff format src/ tests/
	ruff check --fix src/ tests/

run:
	python3 -m src.main

dev:
	textual run --dev src/main.py
