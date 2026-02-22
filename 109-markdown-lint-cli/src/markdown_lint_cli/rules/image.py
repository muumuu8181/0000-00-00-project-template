from __future__ import annotations

from typing import Any

from .base import LintError, Rule


class AltTextRule(Rule):
    id = "alt-text"
    description = "Images must have alternate text."

    def check(self, ast: list[dict[str, Any]], source: str, filename: str) -> list[LintError]:
        self.errors: list[LintError] = []
        self.filename = filename

        for node in ast:
            self.visit(node)

        return self.errors

    def visit(self, node: dict[str, Any]) -> None:
        if node.get("type") == "image":
            # Check alt text
            alt = node.get("alt", "")
            if not alt:
                # Also check children if 'alt' key is missing or empty but children text exists?
                # Mistune usually puts alt text in 'alt' attribute or children.
                # Mistune 3 image structure:
                # {'type': 'image', 'attrs': {'url': 'src', ...}, 'children': [{'type': 'text', 'raw': 'alt'}]}
                # Wait, earlier debug output showed:
                # { "type": "image", "children": [ { "type": "text", "raw": "img" } ], "attrs": { "url": "src.png" } }
                # So the alt text is the children text.

                children_text = ""
                if "children" in node:
                    children_text = "".join(c.get("raw", "") for c in node["children"])

                if not children_text.strip():
                     self.errors.append(
                        LintError(
                            file=self.filename,
                            line=0, # Line finding is hard without source map, defaulting to 0
                            col=0,
                            rule_id=self.id,
                            message="Image missing alt text",
                        )
                    )

        if "children" in node:
            for child in node["children"]:
                if isinstance(child, dict):
                    self.visit(child)
