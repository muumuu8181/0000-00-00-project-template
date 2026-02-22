from __future__ import annotations

from pathlib import Path
from typing import Any

from .base import LintError, Rule


class InternalLinkRule(Rule):
    id = "internal-link"
    description = "Internal links must point to existing files."

    def check(self, ast: list[dict[str, Any]], source: str, filename: str) -> list[LintError]:
        self.errors: list[LintError] = []
        self.filename = filename

        for node in ast:
            self.visit(node)

        return self.errors

    def visit(self, node: dict[str, Any]) -> None:
        if node.get("type") == "link":
            attrs = node.get("attrs", {})
            url = attrs.get("url", "")

            # Ignore external links, mailto, etc.
            if url.startswith("http://") or url.startswith("https://") or url.startswith("mailto:") or url.startswith("ftp://"):
                pass
            elif url.startswith("#"):
                # Anchor link, skip for now
                pass
            else:
                # Relative path
                base_dir = Path(self.filename).parent
                target_path = base_dir / url.split("#")[0]  # Remove anchor

                if not target_path.exists():
                     self.errors.append(
                        LintError(
                            file=self.filename,
                            line=0,
                            col=0,
                            rule_id=self.id,
                            message=f"Broken internal link: {url}",
                        )
                    )

        if "children" in node:
            for child in node["children"]:
                if isinstance(child, dict):
                    self.visit(child)
