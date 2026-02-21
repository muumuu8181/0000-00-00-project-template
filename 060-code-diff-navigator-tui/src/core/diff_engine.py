from typing import List, Tuple
import diff_match_patch as dmp_module


class DiffEngine:
    def __init__(self) -> None:
        self.dmp = dmp_module.diff_match_patch()

    def compute_diff(self, text1: str, text2: str) -> List[Tuple[int, str]]:
        """
        Computes line-based diffs between two texts.
        Returns a list of (operation, text) tuples.
        Operations: -1 (delete), 0 (equal), 1 (insert).
        """
        # Ensure we work with line granularity
        # diff_linesToChars returns (chars1, chars2, lineArray)
        # However, it expects the strings to be passed in.
        # It handles the conversion logic internally.
        line_text1, line_text2, line_array = self.dmp.diff_linesToChars(text1, text2)

        diffs = self.dmp.diff_main(line_text1, line_text2, False)

        # Convert the diffs back to original text lines
        self.dmp.diff_charsToLines(diffs, line_array)

        # Clean up semantic
        self.dmp.diff_cleanupSemantic(diffs)

        return diffs

    def generate_side_by_side(self, diffs: List[Tuple[int, str]]) -> List[dict]:
        """
        Converts diffs into a side-by-side structure.
        Returns a list of rows, where each row is a dict with:
        left_no, left_text, right_no, right_text.
        """
        rows: List[dict] = []
        left_line_no = 1
        right_line_no = 1

        pending_deletes: List[str] = []
        pending_inserts: List[str] = []

        def flush_pending():
            nonlocal left_line_no, right_line_no
            max_len = max(len(pending_deletes), len(pending_inserts))
            for i in range(max_len):
                left_content = pending_deletes[i] if i < len(pending_deletes) else None
                right_content = pending_inserts[i] if i < len(pending_inserts) else None

                row = {
                    "left_no": left_line_no if left_content is not None else None,
                    "left_text": left_content,
                    "right_no": right_line_no if right_content is not None else None,
                    "right_text": right_content,
                }

                if left_content is not None:
                    left_line_no += 1
                if right_content is not None:
                    right_line_no += 1

                rows.append(row)

            pending_deletes.clear()
            pending_inserts.clear()

        for op, text in diffs:
            # splitlines() absorbs the newline, which is fine for display
            # But we need to handle empty lines correctly.
            # If text is "\n", splitlines() is [''].
            # If text is "a\n", splitlines() is ['a'].
            lines = text.splitlines()

            # Special case: if text ends with \n and splitlines consumes it,
            # we might miss the last empty line if the file ends with newline?
            # Actually, diff_linesToChars preserves newlines in the string chunks.
            # "A\n" -> "A\n"
            # splitlines() usually drops the \n.

            # If the diff chunk is just a newline, lines might be empty if we're not careful?
            # ' '.splitlines() -> [' ']
            # '\n'.splitlines() -> [''] (one empty line)
            # ''.splitlines() -> []

            if not lines and text:
                # e.g. text was just empty or something weird, but diffs usually return valid text.
                pass

            if op == 0:  # Equal
                flush_pending()
                for line in lines:
                    row = {
                        "left_no": left_line_no,
                        "left_text": line,
                        "right_no": right_line_no,
                        "right_text": line,
                    }
                    rows.append(row)
                    left_line_no += 1
                    right_line_no += 1
            elif op == -1:  # Delete
                pending_deletes.extend(lines)
            elif op == 1:  # Insert
                pending_inserts.extend(lines)

        flush_pending()
        return rows
