use image_optimizer_wasm::optimize;
use wasm_bindgen_test::*;

#[wasm_bindgen_test]
fn pass() {
    assert_eq!(1 + 1, 2);
}

#[wasm_bindgen_test]
fn test_binding_exists() {
    let data = vec![0u8; 10];
    let result = optimize(&data, 0, 0, 80, "png");
    // It should return Err(JsValue("Failed to load image..."))
    assert!(result.is_err());
}
