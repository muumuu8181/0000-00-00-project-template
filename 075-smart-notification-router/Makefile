.PHONY: install test lint format clean

install:
	pip install -r requirements.txt

test:
	pytest tests/ --cov=src --cov-report=term-missing

lint:
	ruff check .
	black --check .
	mypy .

format:
	black .
	ruff check . --fix

clean:
	rm -rf .pytest_cache .coverage .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
