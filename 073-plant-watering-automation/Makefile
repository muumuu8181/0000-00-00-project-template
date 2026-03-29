.PHONY: install test lint format dev clean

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

dev:
	# Run the app in development mode
	uvicorn src.main:app --reload

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
