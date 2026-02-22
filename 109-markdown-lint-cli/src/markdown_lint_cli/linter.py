from __future__ import annotations

from pathlib import Path
from typing import Any

import mistune

from .config import Config
from .rules.base import LintError, Rule
from .rules.heading import HeadingHierarchyRule
from .rules.image import AltTextRule
from .rules.link import InternalLinkRule


class MarkdownLinter:
    def __init__(self, config: Config | None = None) -> None:
        self.config = config or Config()
        self.rules: list[Rule] = []
        self._load_rules()

    def _load_rules(self) -> None:
        self.rules.append(HeadingHierarchyRule(self.config.rules.get("heading-hierarchy", {})))
        self.rules.append(AltTextRule(self.config.rules.get("alt-text", {})))
        self.rules.append(InternalLinkRule(self.config.rules.get("internal-link", {})))

    def register_rule(self, rule: Rule) -> None:
        self.rules.append(rule)

    def lint_file(self, filepath: Path) -> list[LintError]:
        if not filepath.exists():
            return [
                LintError(
                    file=str(filepath),
                    line=0,
                    col=0,
                    rule_id="core",
                    message=f"File not found: {filepath}",
                )
            ]

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            return self.lint_string(content, str(filepath))
        except Exception as e:
            return [
                LintError(
                    file=str(filepath),
                    line=0,
                    col=0,
                    rule_id="core",
                    message=f"Error reading file: {e}",
                )
            ]

    def lint_string(self, source: str, filename: str) -> list[LintError]:
        # Parse AST
        markdown = mistune.create_markdown(renderer=None)
        # mistune returns the AST (list of dicts) directly when renderer=None
        # Mypy might think it returns str depending on type stubs, so we cast
        ast_obj = markdown(source)
        ast: list[dict[str, Any]]
        # In mistune 3 with renderer=None, it returns the list of tokens
        if isinstance(ast_obj, list):
             # Mypy cannot verify the dict structure easily without TypedDict, so we assume Any
             ast = ast_obj
        else:
             # Should not happen with renderer=None
             ast = []

        errors = []
        for rule in self.rules:
            # Check if rule is enabled in config
            if rule.id in self.config.ignore:
                continue

            rule_errors = rule.check(ast, source, filename)
            errors.extend(rule_errors)

        # Sort errors by line and column
        errors.sort(key=lambda x: (x.line, x.col))
        return errors
