use serde::{Deserialize, Serialize};
use similar::{ChangeTag, TextDiff};
use wasm_bindgen::prelude::*;

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct DiffOutput {
    pub unified_diff: String,
    pub changes: Vec<DiffChange>,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct DiffChange {
    pub tag: String, // "equal", "delete", "insert"
    pub value: String,
}

/// Core logic separated for testing and reuse
pub fn compute_diff_internal(old_text: &str, new_text: &str) -> DiffOutput {
    let diff = TextDiff::from_lines(old_text, new_text);

    let unified_diff = diff.unified_diff().header("Original", "New").to_string();

    let mut changes = Vec::new();
    for change in diff.iter_all_changes() {
        let tag = match change.tag() {
            ChangeTag::Equal => "equal",
            ChangeTag::Delete => "delete",
            ChangeTag::Insert => "insert",
        };
        changes.push(DiffChange {
            tag: tag.to_string(),
            value: change.value().to_string(),
        });
    }

    DiffOutput {
        unified_diff,
        changes,
    }
}

#[wasm_bindgen]
pub fn compute_diff(old_text: &str, new_text: &str) -> Result<JsValue, JsValue> {
    console_error_panic_hook::set_once();
    let output = compute_diff_internal(old_text, new_text);
    serde_wasm_bindgen::to_value(&output).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_simple_diff() {
        let old = "foo";
        let new = "bar";
        let result = compute_diff_internal(old, new);
        assert!(result.unified_diff.contains("--- Original"));
        assert!(result.unified_diff.contains("+++ New"));
        // Check for specific changes
        let has_delete_foo = result
            .changes
            .iter()
            .any(|c| c.tag == "delete" && c.value.contains("foo"));
        let has_insert_bar = result
            .changes
            .iter()
            .any(|c| c.tag == "insert" && c.value.contains("bar"));
        assert!(has_delete_foo, "Should have deleted 'foo'");
        assert!(has_insert_bar, "Should have inserted 'bar'");
    }

    #[test]
    fn test_empty_diff() {
        let result = compute_diff_internal("", "");
        assert!(result.changes.is_empty());
        // Unified diff usually empty or just header
        // For empty input, it might be just "" if no changes.
        // similar crate behavior: if inputs equal, no changes in unified diff output typically unless context
    }

    #[test]
    fn test_equal_diff() {
        let text = "same\ncontent";
        let result = compute_diff_internal(text, text);
        // Unified diff might be empty or minimal
        assert!(
            result.unified_diff.trim().is_empty()
                || !result.changes.iter().any(|c| c.tag != "equal")
        );
    }
}
