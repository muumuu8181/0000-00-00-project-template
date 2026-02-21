use serde::{Deserialize, Serialize};
use similar::{ChangeTag, TextDiff};
use wasm_bindgen::prelude::*;

mod utils;

#[derive(Serialize, Deserialize)]
pub struct DiffLine {
    pub content: String,
    pub type_: String, // "equal", "insert", "delete"
    pub old_lineno: Option<usize>,
    pub new_lineno: Option<usize>,
}

#[derive(Serialize, Deserialize)]
pub struct DiffResult {
    pub changes: Vec<DiffLine>,
}

#[wasm_bindgen]
pub fn compute_diff(old_text: &str, new_text: &str) -> Result<JsValue, JsValue> {
    utils::set_panic_hook();

    let diff = TextDiff::from_lines(old_text, new_text);
    let mut changes = Vec::new();

    for change in diff.iter_all_changes() {
        let type_ = match change.tag() {
            ChangeTag::Delete => "delete",
            ChangeTag::Insert => "insert",
            ChangeTag::Equal => "equal",
        };

        changes.push(DiffLine {
            content: change.value().to_string(),
            type_: type_.to_string(),
            old_lineno: change.old_index(),
            new_lineno: change.new_index(),
        });
    }

    let result = DiffResult { changes };
    Ok(serde_wasm_bindgen::to_value(&result)?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_diff_equal() {
        let old = "foo\nbar";
        let new = "foo\nbar";
        let diff = TextDiff::from_lines(old, new);
        assert_eq!(diff.iter_all_changes().count(), 2);
    }

    #[test]
    fn test_diff_changes() {
        let old = "foo\nbar";
        let new = "foo\nbaz";
        let diff = TextDiff::from_lines(old, new);
        let changes: Vec<_> = diff.iter_all_changes().collect();
        // foo (eq), bar (del), baz (ins)
        assert_eq!(changes.len(), 3);
        assert_eq!(changes[0].tag(), ChangeTag::Equal);
        assert_eq!(changes[1].tag(), ChangeTag::Delete);
        assert_eq!(changes[2].tag(), ChangeTag::Insert);
    }
}
