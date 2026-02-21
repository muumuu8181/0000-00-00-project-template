.PHONY: install lint format test run clean

install:
	pip install -r requirements.txt

lint:
	ruff check .
	mypy src tests

format:
	black .
	ruff check --fix .

test:
	pytest tests/ -v

run:
	uvicorn src.main:app --reload

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
