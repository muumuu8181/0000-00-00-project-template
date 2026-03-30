.PHONY: install test lint run clean

install:
	pip install -e .[dev]

test:
	pytest tests/

lint:
	ruff check src/ tests/
	black --check src/ tests/
	mypy src/

run:
	python -m src.main --config config.yaml

clean:
	rm -rf build/ dist/ *.egg-info .pytest_cache .mypy_cache
	find . -type d -name __pycache__ -exec rm -rf {} +
