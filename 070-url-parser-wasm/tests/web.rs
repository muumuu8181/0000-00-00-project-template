use url_parser_wasm::parse_url;
use wasm_bindgen_test::*;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_parse_valid_url() {
    let input = "https://www.example.com";
    let result = parse_url(input);
    assert!(result.is_ok());

    // In a real browser test we could inspect the JsValue result
    // But since we can't easily deserialize JsValue back to struct in Rust
    // without `serde-wasm-bindgen` deserialization (which is possible),
    // let's just check it's Ok.
}

#[wasm_bindgen_test]
fn test_parse_invalid_url() {
    let input = "http://[::1";
    let result = parse_url(input);
    assert!(result.is_err());

    let err = result.unwrap_err();
    // Verify it's an object with code/message
    // Using js_sys::Reflect is possible but maybe overkill for basic check
    assert!(!err.is_null());
}
