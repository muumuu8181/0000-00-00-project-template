.PHONY: install lint format test clean

install:
	pip install -e .
	pip install pytest ruff mypy

lint:
	ruff check .
	mypy src tests

format:
	ruff check --fix .
	ruff format .

test:
	pytest tests/

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache dist build *.egg-info
