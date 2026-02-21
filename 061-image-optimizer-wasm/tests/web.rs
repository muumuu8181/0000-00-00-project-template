#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use image_optimizer_wasm::optimize_image;
use wasm_bindgen_test::*;

// wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_optimize_returns_error_for_empty_input() {
    let input = vec![];
    let result = optimize_image(&input, 100, 100, "png", 80);
    assert!(result.is_err());
}

#[wasm_bindgen_test]
fn test_optimize_returns_error_for_invalid_format() {
    // Valid minimal PNG header just to pass "load" step if check is shallow?
    // No, image crate does full parsing.
    // So passing garbage checks load failure.
    let input = vec![0, 1, 2, 3];
    let result = optimize_image(&input, 100, 100, "invalid_fmt", 80);
    assert!(result.is_err());
}
