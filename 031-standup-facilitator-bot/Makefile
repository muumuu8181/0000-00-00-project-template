.PHONY: install lint format test run clean

install:
	pip install -r requirements.txt

lint:
	ruff check .
	mypy .
	black --check .

format:
	black .
	ruff check . --fix

test:
	pytest

run:
	python3 -m src.main

clean:
	rm -rf __pycache__
	rm -rf .pytest_cache
	rm -rf .mypy_cache
	rm -rf .ruff_cache
	rm -f standup_bot.db
