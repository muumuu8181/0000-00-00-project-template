.PHONY: install test lint format run clean

install:
	pip install -r requirements.txt

test:
	pytest tests/ -v

lint:
	ruff check src/ tests/
	black --check src/ tests/
	mypy src/ tests/

format:
	black src/ tests/
	ruff check --fix src/ tests/

run:
	uvicorn src.main:app --reload --port 8000

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
