.PHONY: install test lint format dev clean

install:
	pip install -r requirements.txt
	pip install -r requirements-dev.txt

test:
	pytest -v

lint:
	ruff check .
	mypy src tests

format:
	black .
	ruff check --fix .

dev:
	python3 -m src.bot

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
