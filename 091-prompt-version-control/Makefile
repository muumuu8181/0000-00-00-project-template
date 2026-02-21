.PHONY: install test lint format clean

install:
	pip install -r requirements.txt

test:
	pytest tests/

lint:
	ruff check .
	black --check .
	mypy src/ tests/

format:
	black .
	ruff check --fix .

clean:
	rm -rf .pytest_cache
	rm -rf __pycache__
	rm -rf src/__pycache__
	rm -rf tests/__pycache__
	rm -rf .pvc/
	rm -f .coverage
