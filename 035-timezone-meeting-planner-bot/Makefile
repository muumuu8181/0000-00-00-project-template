.PHONY: install test lint run clean

install:
	pip install -r requirements.txt

test:
	python3 -m pytest tests/

lint:
	python3 -m ruff check src/ tests/
	python3 -m black --check src/ tests/
	python3 -m mypy src/ tests/

format:
	python3 -m black src/ tests/
	python3 -m ruff check --fix src/ tests/

run:
	python3 -m src.main

dev:
	python3 -m src.main

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .venv
