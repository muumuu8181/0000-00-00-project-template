import re
import mistune
from typing import Tuple

def parse_frontmatter(text: str) -> Tuple[str, str]:
    frontmatter_regex = r"^---\s*\n(.*?)\n---\s*\n(.*)$"
    match = re.match(frontmatter_regex, text, re.DOTALL)
    if match:
        return match.group(1), match.group(2)
    return "", text

def to_html(text: str) -> str:
    markdown = mistune.create_markdown(plugins=['table', 'url', 'strikethrough'])
    return str(markdown(text))
