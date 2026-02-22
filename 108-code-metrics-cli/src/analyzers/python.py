import ast
import tokenize
from pathlib import Path
from src.analyzers.base import LanguageAnalyzer
from src.models import FileMetrics

class PythonAnalyzer(LanguageAnalyzer):
    """Analyzer for Python files using the ast module."""

    def analyze(self, file_path: Path) -> FileMetrics:
        try:
            content = file_path.read_text(encoding="utf-8")
            tree = ast.parse(content)
        except Exception as e:
            return FileMetrics(
                filename=str(file_path),
                language="Python",
                error=f"Failed to parse: {e}"
            )

        loc = self._count_loc(content)

        # Count comments using tokenize
        try:
            comments = self._count_comments(file_path)
        except Exception:
            comments = 0

        comment_ratio = (comments / loc) if loc > 0 else 0.0

        complexity = self._calculate_complexity(tree)
        coupling = self._calculate_coupling(tree)
        function_length = self._calculate_function_length(tree)

        return FileMetrics(
            filename=str(file_path),
            language="Python",
            loc=loc,
            cyclomatic_complexity=complexity,
            comment_ratio=comment_ratio,
            function_length=function_length,
            coupling=coupling,
        )

    def _count_loc(self, content: str) -> int:
        lines = content.splitlines()
        return len([line for line in lines if line.strip()])

    def _count_comments(self, file_path: Path) -> int:
        comment_lines = 0
        try:
            with open(file_path, 'rb') as f:
                tokens = tokenize.tokenize(f.readline)
                for token in tokens:
                    if token.type == tokenize.COMMENT:
                        comment_lines += 1
        except Exception:
            pass
        return comment_lines

    def _calculate_complexity(self, tree: ast.AST) -> int:
        complexity = 1
        for node in ast.walk(tree):
            if isinstance(node, (ast.If, ast.While, ast.For, ast.AsyncFor, ast.ExceptHandler, ast.IfExp)):
                complexity += 1
            elif isinstance(node, ast.BoolOp):
                complexity += len(node.values) - 1
            elif isinstance(node, ast.comprehension):
                complexity += 1 + len(node.ifs)
        return complexity

    def _calculate_coupling(self, tree: ast.AST) -> int:
        imports = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    imports.add(alias.name.split('.')[0])
            elif isinstance(node, ast.ImportFrom):
                if node.module:
                    imports.add(node.module.split('.')[0])
        return len(imports)

    def _calculate_function_length(self, tree: ast.AST) -> float:
        functions = []
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                # Approximate length: end_lineno - lineno + 1
                if hasattr(node, 'end_lineno') and hasattr(node, 'lineno'):
                    length = node.end_lineno - node.lineno + 1 # type: ignore
                    functions.append(length)

        if not functions:
            return 0.0
        return sum(functions) / len(functions)
