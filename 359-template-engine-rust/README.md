# Template Engine Rust

A minimal Mustache-compatible template engine library implemented in Rust.

## Features

- **Variables**: `{{ key }}`
- **Sections**: `{{# key }} ... {{/ key }}` (loops and conditionals)
- **Inverted Sections**: `{{^ key }} ... {{/ key }}`
- **Partials**: `{{> key }}`
- **Lambdas**: Dynamic content generation via closures.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
template_engine_rust = { path = "." }
```

(Note: This is currently a local crate. Publish to crates.io is not set up.)

## Usage

```rust
use template_engine_rust::{Template, Value};
use std::collections::HashMap;

fn main() {
    // 1. Compile the template
    let source = "Hello {{ name }}!";
    let t = Template::compile(source).unwrap();

    // 2. Prepare data
    let mut data = HashMap::new();
    data.insert("name".to_string(), Value::String("World".to_string()));

    // 3. Render
    let result = t.render(&Value::Map(data)).unwrap();
    println!("{}", result); // Output: Hello World!
}
```

### Data Types

The engine uses a `Value` enum:

- `Value::String(String)`
- `Value::Boolean(bool)`
- `Value::Array(Vec<Value>)`
- `Value::Map(HashMap<String, Value>)`
- `Value::Lambda(Arc<dyn Fn(String) -> String + Send + Sync>)`

### Partials

```rust
let mut main_t = Template::compile("{{> header }} Content").unwrap();
let header_t = Template::compile("<h1>Header</h1>").unwrap();

main_t.register_partial("header", header_t);
```

### Lambdas

Lambdas receive the rendered inner text of the section (or empty string for variables) and return a string.

```rust
let lambda = Value::Lambda(Arc::new(|text| format!("<b>{}</b>", text)));
```

## License

MIT
