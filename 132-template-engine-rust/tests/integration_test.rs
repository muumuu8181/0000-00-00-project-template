use serde_json::json;
use template_engine::TemplateEngine;

#[test]
fn test_normal_complex() {
    let mut engine = TemplateEngine::new();
    engine.register_partial("user", "User: {{name}}").unwrap();

    let template = r#"
        <h1>{{title}}</h1>
        {{#each users}}
            <li>{{> user}} ({{role}})</li>
        {{/each}}
        {{#if show_footer}}
            <footer>Footer</footer>
        {{/if}}
    "#;

    let data = json!({
        "title": "User List",
        "users": [
            {"name": "Alice", "role": "Admin"},
            {"name": "Bob", "role": "User"}
        ],
        "show_footer": true
    });

    let output = engine.render(template, &data).unwrap();

    assert!(output.contains("<h1>User List</h1>"));
    assert!(output.contains("User: Alice (Admin)"));
    assert!(output.contains("User: Bob (User)"));
    assert!(output.contains("<footer>Footer</footer>"));
}

#[test]
fn test_abnormal_missing_partial() {
    let engine = TemplateEngine::new();
    let template = "{{> unknown}}";
    let result = engine.render(template, &json!({}));

    assert!(result.is_err());
    let err = result.err().unwrap();
    assert!(format!("{}", err).contains("Partial not found"));
}

#[test]
fn test_abnormal_syntax_error() {
    let engine = TemplateEngine::new();
    let template = "{{#if true}} Unclosed";
    let result = engine.render(template, &json!({}));

    assert!(result.is_err());
    assert!(format!("{}", result.err().unwrap()).contains("Unclosed block"));
}

#[test]
fn test_boundary_empty_loop() {
    let engine = TemplateEngine::new();
    let template = "<ul>{{#each items}}<li>{{this}}</li>{{/each}}</ul>";
    let data = json!({"items": []});

    let output = engine.render(template, &data).unwrap();
    assert_eq!(output, "<ul></ul>");
}

#[test]
fn test_boundary_inverted_sections() {
    let engine = TemplateEngine::new();
    let template = "{{^if items}}No items{{/if}}";
    let data = json!({"items": false}); // false is falsy

    let output = engine.render(template, &data).unwrap();
    assert_eq!(output, "No items");

    let data = json!({"items": []}); // Empty array is falsy in Handlebars logic usually?
                                     // Wait, my implementation:
                                     // Value::Array(arr) -> !arr.is_empty() != *inverted.
                                     // If arr is empty, is_truthy is false.
                                     // So {{^if}} should trigger.
    let output = engine.render(template, &data).unwrap();
    assert_eq!(output, "No items");
}

#[test]
fn test_deeply_nested() {
    let engine = TemplateEngine::new();
    let template = "{{#a}}{{#b}}{{#c}}{{d}}{{/c}}{{/b}}{{/a}}";
    let data = json!({"a": {"b": {"c": {"d": "Deep"}}}});
    // Note: my "generic section" logic:
    // If "a" is object, it pushes it to stack.
    // Then "b" is looked up in stack (in "a"). It pushes "b".
    // Then "c" pushes "c".
    // Then "d" is found in "c".

    let output = engine.render(template, &data).unwrap();
    assert_eq!(output, "Deep");
}
