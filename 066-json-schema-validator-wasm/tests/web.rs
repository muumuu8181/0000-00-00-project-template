#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use wasm_bindgen_test::*;
use json_schema_validator_wasm::validate;
use serde_wasm_bindgen::from_value;
use serde::Deserialize;

#[derive(Deserialize, Debug)]
struct ValidationResult {
    valid: bool,
    errors: Vec<ValidationError>,
}

#[derive(Deserialize, Debug)]
struct ValidationError {
    message: String,
    instance_path: String,
    schema_path: String,
}

#[wasm_bindgen_test]
fn test_validate_valid() {
    let schema = r#"{"type": "string"}"#;
    let instance = r#""hello""#;
    let result = validate(schema, instance).unwrap();

    let res: ValidationResult = from_value(result).unwrap();
    assert!(res.valid);
    assert!(res.errors.is_empty());
}

#[wasm_bindgen_test]
fn test_validate_invalid() {
    let schema = r#"{"type": "integer"}"#;
    let instance = r#""hello""#;
    let result = validate(schema, instance).unwrap();

    let res: ValidationResult = from_value(result).unwrap();
    assert!(!res.valid);
    assert_eq!(res.errors.len(), 1);
    // message might vary slightly by implementation, but checking existence is good
    assert!(res.errors[0].message.contains("integer"));
}

#[wasm_bindgen_test]
fn test_validate_malformed() {
    let schema = r#"{"type": "string"}"#;
    let instance = r#"{hello}"#;
    let result = validate(schema, instance);
    assert!(result.is_err());
}
