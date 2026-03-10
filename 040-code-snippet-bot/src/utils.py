from typing import cast

from pygments.lexers import get_lexer_by_name, guess_lexer
from pygments.util import ClassNotFound


def detect_language(code: str) -> str:
    try:
        lexer = guess_lexer(code)
        # Return the first alias which is usually the common short name (e.g., 'python')
        if lexer.aliases:
            return cast(str, lexer.aliases[0])
        return cast(str, lexer.name)
    except ClassNotFound:
        return "text"


def normalize_language(lang: str) -> str | None:
    try:
        lexer = get_lexer_by_name(lang)
        if lexer.aliases:
            return cast(str, lexer.aliases[0])
        return cast(str, lexer.name)
    except ClassNotFound:
        return None
