.PHONY: install lint format test run dev clean

# Install dependencies
install:
	pip install -r requirements.txt

# Lint code
lint:
	ruff check .
	mypy .

# Format code
format:
	black .
	ruff check --fix .

# Run tests
test:
	PYTHONPATH=. pytest tests/

# Run the application
run:
	PYTHONPATH=. python src/main.py

# Run in development mode (with reload)
dev:
	PYTHONPATH=. uvicorn src.web:app --reload --host 0.0.0.0 --port 8000

# Clean temporary files
clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache
	find . -type d -name "__pycache__" -exec rm -rf {} +
