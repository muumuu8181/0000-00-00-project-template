import pytest
from pathlib import Path
from src.analyzers.python import PythonAnalyzer
from src.models import FileMetrics

@pytest.fixture
def python_analyzer():
    return PythonAnalyzer()

def test_analyze_simple_python(python_analyzer, tmp_path):
    code = """
def hello():
    print("Hello")
    if True:
        print("World")
"""
    f = tmp_path / "simple.py"
    f.write_text(code, encoding="utf-8")

    metrics = python_analyzer.analyze(f)

    assert metrics.language == "Python"
    assert metrics.loc == 4
    assert metrics.cyclomatic_complexity == 2  # 1 (base) + 1 (if)
    assert metrics.function_length == 4.0 # 4 lines / 1 function
    assert metrics.coupling == 0

def test_analyze_complexity(python_analyzer, tmp_path):
    code = """
def complex_func(x):
    if x > 0:
        for i in range(x):
            while i < 10:
                try:
                    pass
                except ValueError:
                    pass
"""
    f = tmp_path / "complex.py"
    f.write_text(code, encoding="utf-8")

    metrics = python_analyzer.analyze(f)
    # 1 (base) + 1(if) + 1(for) + 1(while) + 1(except) = 5
    assert metrics.cyclomatic_complexity == 5

def test_analyze_coupling(python_analyzer, tmp_path):
    code = """
import os
import sys
from collections import deque
import os.path
"""
    f = tmp_path / "coupling.py"
    f.write_text(code, encoding="utf-8")

    metrics = python_analyzer.analyze(f)
    # os, sys, collections. (os.path is skipped or merged with os? My logic splits by .)
    # Logic: alias.name.split('.')[0]
    # os -> os
    # sys -> sys
    # collections -> collections
    # os.path -> os
    # Unique: os, sys, collections -> 3
    assert metrics.coupling == 3

def test_analyze_comments(python_analyzer, tmp_path):
    code = """
# This is a comment
def foo():
    pass
# Another comment
"""
    f = tmp_path / "comments.py"
    f.write_text(code, encoding="utf-8")

    metrics = python_analyzer.analyze(f)
    assert metrics.loc == 4 # def, pass, #, # (Wait, LOC excludes pure blank lines, comments are lines?)
    # My LOC logic: len([line for line in lines if line.strip()])
    # Comments are lines.

    # Comments count: tokenize should find 2 comments.
    # Logic: comment_ratio = comments / loc
    # 2 / 4 = 0.5
    assert metrics.comment_ratio == 0.5

def test_analyze_error(python_analyzer, tmp_path):
    f = tmp_path / "bad.py"
    f.write_text("def foo( broken", encoding="utf-8")

    metrics = python_analyzer.analyze(f)
    assert metrics.error is not None
    assert "Failed to parse" in metrics.error
