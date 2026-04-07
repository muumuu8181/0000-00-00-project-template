import tree_sitter_javascript
import tree_sitter_typescript
import tree_sitter_go
from tree_sitter import Language, Parser, Node
from pathlib import Path
from typing import List, Set, Dict, Any, Generator, Optional
from src.analyzers.base import LanguageAnalyzer
from src.models import FileMetrics

class TreeSitterAnalyzer(LanguageAnalyzer):
    """Analyzer for JavaScript, TypeScript, and Go using tree-sitter."""

    def __init__(self) -> None:
        self.parsers: Dict[str, Parser] = {}
        self.languages: Dict[str, Language] = {}
        self._initialize_languages()

        # Configuration for node types
        self.config = {
            "javascript": {
                "complexity": {
                    "if_statement", "for_statement", "for_in_statement", "for_of_statement",
                    "while_statement", "do_statement", "switch_case", "catch_clause",
                    "ternary_expression"
                },
                "bool_op": {"binary_expression"},
                "functions": {"function_declaration", "method_definition", "arrow_function", "function"},
                "comments": {"comment"},
                "imports": {"import_statement", "call_expression"},
            },
            "typescript": {
                "complexity": {
                    "if_statement", "for_statement", "for_in_statement", "for_of_statement",
                    "while_statement", "do_statement", "switch_case", "catch_clause",
                    "ternary_expression"
                },
                "bool_op": {"binary_expression"},
                "functions": {"function_declaration", "method_definition", "arrow_function", "function"},
                "comments": {"comment"},
                "imports": {"import_statement", "call_expression"},
            },
            "go": {
                "complexity": {
                    "if_statement", "for_statement", "expression_switch_statement",
                    "type_switch_statement", "communication_case", "select_statement"
                },
                "bool_op": {"binary_expression"},
                "functions": {"function_declaration", "method_declaration", "func_literal"},
                "comments": {"comment"},
                "imports": {"import_spec"},
            }
        }

    def _initialize_languages(self) -> None:
        try:
            self.languages["javascript"] = Language(tree_sitter_javascript.language())
            self.languages["typescript"] = Language(tree_sitter_typescript.language_typescript())
            self.languages["go"] = Language(tree_sitter_go.language())

            for lang_name, lang_obj in self.languages.items():
                parser = Parser(lang_obj)
                self.parsers[lang_name] = parser
        except Exception as e:
            # In a real scenario, we might want to log this or fail if critical
            print(f"Warning: Failed to initialize some tree-sitter languages: {e}")

    def analyze(self, file_path: Path) -> FileMetrics:
        lang = self._detect_language(file_path)
        if not lang or lang not in self.parsers:
            # Fallback or skip
            return FileMetrics(
                filename=str(file_path),
                language=lang or "Unknown",
                error=f"Unsupported language or parser not initialized for {lang}"
            )

        try:
            content = file_path.read_text(encoding="utf-8")
            parser = self.parsers[lang]
            tree = parser.parse(bytes(content, "utf8"))
        except Exception as e:
             return FileMetrics(
                filename=str(file_path),
                language=lang,
                error=f"Failed to parse: {e}"
            )

        loc = self._count_loc(content)
        config = self.config.get(lang, {})

        root_node = tree.root_node
        comments = self._count_comments(root_node, config)
        comment_ratio = (comments / loc) if loc > 0 else 0.0

        complexity = self._calculate_complexity(root_node, config)
        coupling = self._calculate_coupling(root_node, config)
        function_length = self._calculate_function_length(root_node, config)

        return FileMetrics(
            filename=str(file_path),
            language=lang.capitalize(),
            loc=loc,
            cyclomatic_complexity=complexity,
            comment_ratio=comment_ratio,
            function_length=function_length,
            coupling=coupling,
        )

    def _traverse(self, node: Node) -> Generator[Node, None, None]:
        cursor = node.walk()
        visited_children = False
        while True:
            if not visited_children:
                if cursor.node:
                    yield cursor.node
                if cursor.goto_first_child():
                    continue

            if cursor.goto_next_sibling():
                visited_children = False
                continue

            if cursor.goto_parent():
                visited_children = True
                continue
            else:
                break

    def _detect_language(self, file_path: Path) -> str:
        ext = file_path.suffix.lower()
        if ext in [".js", ".jsx", ".mjs", ".cjs"]:
            return "javascript"
        elif ext in [".ts", ".tsx"]:
            return "typescript"
        elif ext == ".go":
            return "go"
        return ""

    def _count_loc(self, content: str) -> int:
        lines = content.splitlines()
        return len([line for line in lines if line.strip()])

    def _count_comments(self, node: Node, config: Dict[str, Any]) -> int:
        comment_types = config.get("comments", set())
        count = 0
        for n in self._traverse(node):
            if n.type in comment_types:
                count += 1
        return count

    def _get_node_text(self, node: Node) -> str:
        if node.text:
            return node.text.decode("utf8")
        return ""

    def _calculate_complexity(self, node: Node, config: Dict[str, Any]) -> int:
        complexity = 1
        comp_types = config.get("complexity", set())
        bool_types = config.get("bool_op", set())

        for n in self._traverse(node):
            if n.type in comp_types:
                complexity += 1
            elif n.type in bool_types:
                # Check for && and ||
                # Try to find operator child
                op_node = n.child_by_field_name("operator")
                if op_node:
                    op_text = self._get_node_text(op_node)
                    if op_text in ["&&", "||"]:
                        complexity += 1
                else:
                    # Fallback for some grammars where binary_expression structure is flat or different
                    # Iterate children to find operator
                    for child in n.children:
                        if child.type == "&&" or child.type == "||":
                            complexity += 1
                        elif child.type == "binary_op" or child.type == "rel_op": # Some grammars
                             if self._get_node_text(child) in ["&&", "||"]:
                                 complexity += 1
        return complexity

    def _calculate_coupling(self, node: Node, config: Dict[str, Any]) -> int:
        imports = set()
        import_types = config.get("imports", set())

        for n in self._traverse(node):
            if n.type in import_types:
                src = self._extract_import_source(n)
                if src:
                    imports.add(src)
        return len(imports)

    def _extract_import_source(self, node: Node) -> str:
        if node.type == "import_statement":
            # JS/TS: child 'source' (string)
            src_node = node.child_by_field_name("source")
            if src_node:
                return self._get_node_text(src_node).strip("'\"")

        elif node.type == "call_expression":
            # JS/TS require check
            func = node.child_by_field_name("function")
            if func and self._get_node_text(func) == "require":
                args = node.child_by_field_name("arguments")
                if args and args.child_count > 0:
                    for child in args.children:
                        if child.type == "string":
                            return self._get_node_text(child).strip("'\"")

        elif node.type == "import_spec":
            # Go: path
            path_node = node.child_by_field_name("path")
            if path_node:
                return self._get_node_text(path_node).strip('"')

        return ""

    def _calculate_function_length(self, node: Node, config: Dict[str, Any]) -> float:
        functions = []
        func_types = config.get("functions", set())

        for n in self._traverse(node):
            if n.type in func_types:
                start = n.start_point.row
                end = n.end_point.row
                functions.append(end - start + 1)

        if not functions:
            return 0.0
        return sum(functions) / len(functions)
