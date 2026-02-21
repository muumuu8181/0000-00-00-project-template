install:
	pip install -r requirements.txt
	pip install -e .

test:
	PYTHONPATH=. pytest

lint:
	ruff check .
	black --check .
	mypy src

format:
	ruff check --fix .
	black .

clean:
	rm -rf __pycache__ .pytest_cache .mypy_cache dist build *.egg-info
