.PHONY: install test lint format run clean

install:
	pip install -e ".[dev]"

test:
	python -m pytest tests/ -v

lint:
	ruff check src/ tests/
	mypy src/ tests/

format:
	ruff format src/ tests/

run:
	uvicorn src.main:app --reload

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache *.sqlite3
