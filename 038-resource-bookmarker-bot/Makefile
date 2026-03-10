.PHONY: install test lint format clean run

install:
	pip install -r requirements.txt

test:
	pytest tests/

lint:
	ruff check .
	black --check .
	mypy src/ tests/

format:
	ruff check --fix .
	black .

clean:
	rm -rf __pycache__
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -rf .ruff_cache

run:
	python -m src.bot
