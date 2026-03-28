use text_diff_wasm::compute_diff;
use wasm_bindgen_test::*;

#[wasm_bindgen_test]
fn test_diff_wasm_integration() {
    let old = "foo\nbar";
    let new = "foo\nbaz";
    let result = compute_diff(old, new);
    assert!(result.is_ok());
    let val = result.unwrap();
    assert!(!val.is_null());
    assert!(!val.is_undefined());
}
