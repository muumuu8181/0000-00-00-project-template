.PHONY: install test lint format dev

install:
	pip install -r requirements.txt

test:
	pytest tests/

lint:
	ruff check src/ tests/
	black --check src/ tests/
	mypy src/ tests/

format:
	ruff check --fix src/ tests/
	black src/ tests/

dev:
	export PYTHONPATH=$PYTHONPATH:. && python3 -m src.main
