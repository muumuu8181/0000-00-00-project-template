import pytest
from pathlib import Path
from src.analyzers.polyglot import TreeSitterAnalyzer
from src.models import FileMetrics

@pytest.fixture
def polyglot_analyzer():
    return TreeSitterAnalyzer()

def test_analyze_javascript(polyglot_analyzer, tmp_path):
    code = """
function hello() {
    console.log("Hello");
    if (true) {
        return;
    }
}
// Comment
"""
    f = tmp_path / "simple.js"
    f.write_text(code, encoding="utf-8")

    metrics = polyglot_analyzer.analyze(f)

    assert metrics.language == "Javascript"
    # Lines:
    # function hello() {
    #     console.log("Hello");
    #     if (true) {
    #         return;
    #     }
    # }
    # // Comment
    # (6 lines total, assuming newlines)
    #
    # Complexity: 1 (base) + 1 (if) = 2
    # Comments: 1
    # Function length: 5 lines? (function start to end)

    assert metrics.loc == 7 # function(1), log(2), if(3), return(4), }(5), }(6), //(7).
    # Wait, my LOC logic is `splitlines()` filter `strip()`.
    # code string has 8 lines (empty first/last?).
    # `strip()` removes blank lines.

    assert metrics.cyclomatic_complexity == 2
    assert metrics.comment_ratio > 0

def test_analyze_go(polyglot_analyzer, tmp_path):
    code = """
package main
import "fmt"

func main() {
    fmt.Println("Hello")
    for i := 0; i < 10; i++ {
        if i % 2 == 0 {
            continue
        }
    }
}
"""
    f = tmp_path / "main.go"
    f.write_text(code, encoding="utf-8")

    metrics = polyglot_analyzer.analyze(f)

    assert metrics.language == "Go"
    # Complexity: 1 (base) + 1 (for) + 1 (if) = 3
    assert metrics.cyclomatic_complexity == 3
    # Imports: fmt -> 1
    assert metrics.coupling == 1

def test_analyze_typescript(polyglot_analyzer, tmp_path):
    code = """
import { Component } from 'react';

class MyComponent {
    render() {
        return <div>Hello</div>;
    }
}
"""
    f = tmp_path / "comp.tsx"
    f.write_text(code, encoding="utf-8")

    metrics = polyglot_analyzer.analyze(f)

    assert metrics.language == "Typescript"
    # Complexity: 1 (base) -> 1
    assert metrics.cyclomatic_complexity == 1
    # Coupling: 'react' -> 1
    assert metrics.coupling == 1

def test_unsupported_language(polyglot_analyzer, tmp_path):
    f = tmp_path / "test.rb"
    f.write_text("def foo; end", encoding="utf-8")

    metrics = polyglot_analyzer.analyze(f)

    assert metrics.error is not None
    assert "Unsupported language" in metrics.error
