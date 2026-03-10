use std::collections::HashMap;
use std::sync::Arc;
use template_engine_rust::{Template, Value};

#[test]
fn test_variable() {
    let t = Template::compile("Hello {{name}}!").unwrap();
    let mut data = HashMap::new();
    data.insert("name".to_string(), Value::String("World".to_string()));
    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "Hello World!");
}

#[test]
fn test_section_array() {
    let t = Template::compile("{{#items}}* {{.}}\n{{/items}}").unwrap();
    let items = vec![
        Value::String("A".to_string()),
        Value::String("B".to_string()),
    ];
    let mut data = HashMap::new();
    data.insert("items".to_string(), Value::Array(items));
    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "* A\n* B\n");
}

#[test]
fn test_section_object() {
    let t = Template::compile("{{#person}}Name: {{name}}{{/person}}").unwrap();
    let mut person = HashMap::new();
    person.insert("name".to_string(), Value::String("Alice".to_string()));

    let mut data = HashMap::new();
    data.insert("person".to_string(), Value::Map(person));

    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "Name: Alice");
}

#[test]
fn test_inverted_section() {
    let t = Template::compile("{{^items}}No items{{/items}}").unwrap();
    let mut data = HashMap::new();
    data.insert("items".to_string(), Value::Array(vec![]));
    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "No items");

    // Also false
    let mut data2 = HashMap::new();
    data2.insert("items".to_string(), Value::Boolean(false));
    let result2 = t.render(&Value::Map(data2)).unwrap();
    assert_eq!(result2, "No items");
}

#[test]
fn test_partial() {
    let mut t = Template::compile("{{> header }}Content").unwrap();
    let header_t = Template::compile("Header: ").unwrap();
    t.register_partial("header", header_t);

    let data = HashMap::new();
    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "Header: Content");
}

#[test]
fn test_lambda_variable() {
    let t = Template::compile("Result: {{my_lambda}}").unwrap();

    let lambda = Value::Lambda(Arc::new(|_| "Called".to_string()));

    let mut data = HashMap::new();
    data.insert("my_lambda".to_string(), lambda);

    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "Result: Called");
}

#[test]
fn test_lambda_section() {
    let t = Template::compile("{{#bold}}text{{/bold}}").unwrap();

    let lambda = Value::Lambda(Arc::new(|s: String| format!("<b>{}</b>", s)));

    let mut data = HashMap::new();
    data.insert("bold".to_string(), lambda);

    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "<b>text</b>");
}

#[test]
fn test_nested_context() {
    let t = Template::compile("{{#outer}}{{#inner}}{{name}}{{/inner}}{{/outer}}").unwrap();

    let mut inner = HashMap::new();
    inner.insert("name".to_string(), Value::String("Inner".to_string()));

    let mut outer = HashMap::new();
    outer.insert("inner".to_string(), Value::Map(inner));

    let mut data = HashMap::new();
    data.insert("outer".to_string(), Value::Map(outer));

    let result = t.render(&Value::Map(data)).unwrap();
    assert_eq!(result, "Inner");
}
