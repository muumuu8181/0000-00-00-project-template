# diff-algorithm-py

A Python library implementing the Myers diff algorithm. Supports line-level and character-level diffs, unified and side-by-side output, and patch management.

## Installation

```bash
git clone https://github.com/your/repo.git
cd 377-diff-algorithm-py
pip install -e .
```

## Usage

### High-Level API

#### Line Diff

```python
from diff_lib.api import diff_lines
from diff_lib.models import EditOp

original = "line1\nline2\nline3\n"
modified = "line1\nline2_mod\nline3\n"

edits: list[EditOp[str]] = diff_lines(original, modified)

for op in edits:
    print(op)
```

#### Character Diff

```python
from diff_lib.api import diff_chars

edits = diff_chars("hello world", "hello python")
```

### Formatting

#### Unified Diff

```python
from diff_lib.formatters import format_unified

diff_output = format_unified(edits, context_lines=3)
print(diff_output)
```

Output:
```
--- Original
+++ New
@@ -1,3 +1,3 @@
 line1
-line2
+line2_mod
 line3
```

#### Side-by-Side Diff

```python
from diff_lib.formatters import format_side_by_side

diff_output = format_side_by_side(edits, width=80)
print(diff_output)
```

Output:
```
line1                                    line1
line2                                  | line2_mod
line3                                    line3
```

### Patch Management

#### Creating a Patch

```python
from diff_lib.patch import create_patch

original_text = "foo\nbar\nbaz\n"
new_text = "foo\nbar_mod\nbaz\n"

patch_string = create_patch(original_text, new_text)
```

#### Applying a Patch

```python
from diff_lib.patch import apply_patch

try:
    patched_text = apply_patch(original_text, patch_string)
    assert patched_text == new_text
except PatchApplyError as e:
    print(f"Failed to apply patch: {e}")
```

## Development

Requires Python 3.10+.

### Setup

```bash
make install
```

### Testing

```bash
make test
```

### Linting

```bash
make lint
```

## License

MIT
