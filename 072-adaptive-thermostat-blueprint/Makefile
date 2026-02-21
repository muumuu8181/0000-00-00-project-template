.PHONY: install lint format test dev clean

install:
	pip install -r requirements.txt

lint:
	ruff check src tests
	mypy src tests

format:
	black src tests
	ruff check --fix src tests

test:
	PYTHONPATH=. pytest tests/

dev:
	PYTHONPATH=. python src/app.py

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	rm -rf .pytest_cache .mypy_cache .ruff_cache
