use jsonschema::JSONSchema;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use wasm_bindgen::prelude::*;

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct ValidationError {
    pub message: String,
    pub instance_path: String,
    pub schema_path: String,
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct ValidationResult {
    pub valid: bool,
    pub errors: Vec<ValidationError>,
}

pub fn validate_pure(schema_str: &str, instance_str: &str) -> Result<ValidationResult, String> {
    let schema: Value = serde_json::from_str(schema_str)
        .map_err(|e| format!("Invalid schema JSON: {}", e))?;

    let instance: Value = serde_json::from_str(instance_str)
        .map_err(|e| format!("Invalid instance JSON: {}", e))?;

    let compiled = JSONSchema::compile(&schema)
        .map_err(|e| format!("Invalid schema: {}", e))?;

    let result = compiled.validate(&instance);

    match result {
        Ok(_) => Ok(ValidationResult {
            valid: true,
            errors: Vec::new(),
        }),
        Err(errors) => {
            let error_list: Vec<ValidationError> = errors
                .map(|e| ValidationError {
                    message: e.to_string(),
                    instance_path: e.instance_path.to_string(),
                    schema_path: e.schema_path.to_string(),
                })
                .collect();
            Ok(ValidationResult {
                valid: false,
                errors: error_list,
            })
        }
    }
}

#[wasm_bindgen]
pub fn validate(schema_str: &str, instance_str: &str) -> Result<JsValue, JsValue> {
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();

    match validate_pure(schema_str, instance_str) {
        Ok(result) => Ok(serde_wasm_bindgen::to_value(&result)?),
        Err(e) => Err(JsValue::from_str(&e)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_json() {
        let schema = r#"{"type": "string"}"#;
        let instance = r#""hello""#;
        let result = validate_pure(schema, instance).unwrap();
        assert!(result.valid);
        assert!(result.errors.is_empty());
    }

    #[test]
    fn test_invalid_json() {
        let schema = r#"{"type": "integer"}"#;
        let instance = r#""hello""#;
        let result = validate_pure(schema, instance).unwrap();
        assert!(!result.valid);
        assert!(!result.errors.is_empty());
        assert_eq!(result.errors[0].message, r#""hello" is not of type "integer""#);
    }

    #[test]
    fn test_malformed_json() {
        let schema = r#"{"type": "string"}"#;
        let instance = r#"{hello}"#;
        let result = validate_pure(schema, instance);
        assert!(result.is_err());
    }
}
