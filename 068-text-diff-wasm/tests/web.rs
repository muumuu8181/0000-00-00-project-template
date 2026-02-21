//! Test suite for the Web and headless browsers.

#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use text_diff_wasm::compute_diff;
use wasm_bindgen_test::*;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_compute_diff_simple() {
    let old = "foo";
    let new = "bar";
    let result = compute_diff(old, new);
    assert!(result.is_ok());
}

#[wasm_bindgen_test]
fn test_compute_diff_equal() {
    let old = "foo";
    let new = "foo";
    let result = compute_diff(old, new);
    assert!(result.is_ok());
}

#[wasm_bindgen_test]
fn test_compute_diff_empty() {
    let old = "";
    let new = "";
    let result = compute_diff(old, new);
    assert!(result.is_ok());
}
