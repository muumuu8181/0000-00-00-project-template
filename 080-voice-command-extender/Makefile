.PHONY: install test lint format dev clean

install:
	pip install -r requirements.txt

test:
	pytest tests/ -v

lint:
	ruff check src tests
	black --check src tests
	mypy src tests

format:
	black src tests
	ruff check --fix src tests

dev:
	python3 -m src.main "what used the most power today?"

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
