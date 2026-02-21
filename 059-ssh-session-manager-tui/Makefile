.PHONY: test lint format dev clean

test:
	pytest tests/

lint:
	ruff check src tests
	mypy src tests

format:
	ruff format src tests

dev:
	python -m src.main

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -name "*.pyc" -delete
