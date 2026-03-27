use json_schema_validator_wasm::validate;
use serde_json::json;
use wasm_bindgen_test::*;

// wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_validate_success() {
    let schema = json!({"type": "string"});
    let instance = json!("hello");

    let schema_js = serde_wasm_bindgen::to_value(&schema).unwrap();
    let instance_js = serde_wasm_bindgen::to_value(&instance).unwrap();

    let result = validate(schema_js, instance_js).unwrap();

    let result_obj: serde_json::Value = serde_wasm_bindgen::from_value(result).unwrap();

    assert_eq!(result_obj["valid"], true);
    assert!(result_obj["errors"].as_array().unwrap().is_empty());
}

#[wasm_bindgen_test]
fn test_validate_failure() {
    let schema = json!({"type": "integer"});
    let instance = json!("hello");

    let schema_js = serde_wasm_bindgen::to_value(&schema).unwrap();
    let instance_js = serde_wasm_bindgen::to_value(&instance).unwrap();

    let result = validate(schema_js, instance_js).unwrap();
    let result_obj: serde_json::Value = serde_wasm_bindgen::from_value(result).unwrap();

    assert_eq!(result_obj["valid"], false);
    assert!(!result_obj["errors"].as_array().unwrap().is_empty());
}
