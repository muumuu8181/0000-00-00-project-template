install:
	pip install -r requirements.txt -r requirements-dev.txt

test:
	PYTHONPATH=. pytest tests/

lint:
	ruff check .
	mypy .

format:
	black .
	ruff check --fix .

run:
	python -m src.bot

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache *.db
