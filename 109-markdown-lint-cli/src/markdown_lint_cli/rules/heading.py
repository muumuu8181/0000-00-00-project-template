from __future__ import annotations

import re
from typing import Any

from .base import LintError, Rule


class HeadingHierarchyRule(Rule):
    id = "heading-hierarchy"
    description = "Heading levels should increment by at most one."

    def check(self, ast: list[dict[str, Any]], source: str, filename: str) -> list[LintError]:
        errors = []
        lines = source.splitlines()
        current_line_idx = 0

        # Traverse AST to find headings
        headings = []
        for node in ast:
            if node["type"] == "heading":
                headings.append(node)

        last_level = 0

        for heading in headings:
            level = heading["attrs"]["level"]

            # Find the line number
            found_line = 0
            found_col = 0

            # Extract raw text content for searching
            text_content = ""
            if "children" in heading:
                for child in heading["children"]:
                    if "raw" in child:
                        text_content += child["raw"]

            # Search for the heading in source starting from current_line_idx
            for i in range(current_line_idx, len(lines)):
                line = lines[i]
                # Check for ATX heading
                atx_match = re.match(r"^(#{1,6})\s+(.*)", line)
                if atx_match:
                    h_level = len(atx_match.group(1))
                    h_text = atx_match.group(2).strip()
                    # Simplified matching: if level matches and text contains content
                    if h_level == level and (text_content in h_text or not text_content):
                        found_line = i + 1
                        found_col = 1
                        current_line_idx = i + 1
                        break

                # Check for Setext heading
                if i + 1 < len(lines):
                    next_line = lines[i+1].strip()
                    if re.match(r"^=+$", next_line) and level == 1:
                        if text_content in line:
                            found_line = i + 1
                            found_col = 1
                            current_line_idx = i + 2 # Skip underline
                            break
                    elif re.match(r"^-+$", next_line) and level == 2:
                         if text_content in line:
                            found_line = i + 1
                            found_col = 1
                            current_line_idx = i + 2
                            break

            if found_line == 0:
                # Could not locate line, default to 1 or skip
                # This happens if our simplistic search fails
                found_line = 1

            # Check hierarchy
            # Rule: h(N) -> h(N+1) is ok. h(N) -> h(N+2) is skipped.
            # h1 -> h3 is skipped.
            # Only check if we have a previous level.
            # Also, h1 usually starts doc.
            if last_level != 0 and level > last_level + 1:
                errors.append(
                    LintError(
                        file=filename,
                        line=found_line,
                        col=found_col,
                        rule_id=self.id,
                        message=f"Heading level skipped: h{last_level} -> h{level}",
                        severity="error",
                    )
                )

            last_level = level

        return errors
