.PHONY: install test lint format run clean

install:
	pip install -r requirements.txt

test:
	pytest

lint:
	ruff check .
	black --check .
	mypy .

format:
	ruff check --fix .
	black .

run:
	python src/bot.py

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
	find . -name "*.pyc" -delete
