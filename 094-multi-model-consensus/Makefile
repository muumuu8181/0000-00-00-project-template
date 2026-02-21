.PHONY: install test lint format clean run

install:
	pip install -e ".[dev]"

test:
	pytest tests/

lint:
	ruff check .
	mypy src/

format:
	ruff check --fix .
	ruff format .

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache __pycache__ dist build *.egg-info .coverage coverage.xml htmlcov

run:
	python -m src.main
