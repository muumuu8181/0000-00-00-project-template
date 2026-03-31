.PHONY: setup test lint format clean

setup:
	pip install -r requirements.txt

test:
	PYTHONPATH=. pytest tests/

lint:
	ruff check src tests
	mypy src tests

format:
	black src tests
	ruff check --fix src tests

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
	find . -name "*.pyc" -delete
