#![deny(clippy::all)]
#![deny(warnings)]

use jsonschema::JSONSchema;
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

#[derive(Serialize, Deserialize, Debug)]
pub struct ValidationError {
    path: String,
    message: String,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ValidationResult {
    valid: bool,
    errors: Vec<ValidationError>,
}

fn validate_impl(
    schema: &serde_json::Value,
    instance: &serde_json::Value,
) -> Result<ValidationResult, String> {
    let compiled =
        JSONSchema::compile(schema).map_err(|e| format!("Invalid JSON Schema: {}", e))?;

    let validation_output = match compiled.validate(instance) {
        Ok(_) => Ok(ValidationResult {
            valid: true,
            errors: vec![],
        }),
        Err(errors) => {
            let error_list: Vec<ValidationError> = errors
                .map(|e| ValidationError {
                    path: e.instance_path.to_string(),
                    message: e.to_string(),
                })
                .collect();
            Ok(ValidationResult {
                valid: false,
                errors: error_list,
            })
        }
    };
    validation_output
}

#[wasm_bindgen]
pub fn validate(schema: JsValue, instance: JsValue) -> Result<JsValue, JsValue> {
    console_error_panic_hook::set_once();

    let schema_json: serde_json::Value = serde_wasm_bindgen::from_value(schema)
        .map_err(|e| JsValue::from_str(&format!("Invalid schema JSON: {}", e)))?;

    let instance_json: serde_json::Value = serde_wasm_bindgen::from_value(instance)
        .map_err(|e| JsValue::from_str(&format!("Invalid instance JSON: {}", e)))?;

    let result = validate_impl(&schema_json, &instance_json).map_err(|e| JsValue::from_str(&e))?;

    serde_wasm_bindgen::to_value(&result).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_valid_schema() {
        let schema = json!({
            "type": "object",
            "properties": {
                "name": { "type": "string" }
            },
            "required": ["name"]
        });
        let instance = json!({ "name": "Alice" });

        let result = validate_impl(&schema, &instance).unwrap();
        assert!(result.valid);
        assert!(result.errors.is_empty());
    }

    #[test]
    fn test_invalid_instance() {
        let schema = json!({
            "type": "object",
            "properties": {
                "age": { "type": "integer", "minimum": 0 }
            }
        });
        let instance = json!({ "age": -5 });

        let result = validate_impl(&schema, &instance).unwrap();
        assert!(!result.valid);
        assert_eq!(result.errors.len(), 1);
        assert_eq!(result.errors[0].path, "/age");
    }
}
