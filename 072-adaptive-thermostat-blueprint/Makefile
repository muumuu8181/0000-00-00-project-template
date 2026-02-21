.PHONY: install test lint format clean

install:
	pip install -r requirements.txt

test:
	pytest tests/

lint:
	ruff check .
	mypy src/

format:
	black .
	ruff check --fix .

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache
