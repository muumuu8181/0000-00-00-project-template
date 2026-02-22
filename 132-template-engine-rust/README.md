# Minimal Handlebars-compatible Template Engine

## Overview

This project implements a minimal Handlebars-compatible template engine in Rust. It is designed to be lightweight, fast (zero-copy parsing), and `no_std` compatible (with `alloc`).

Key features:
- **Zero-copy parsing**: Uses lifetimes to reference the original template string, minimizing memory allocation.
- **`no_std` compatible**: Can be used in environments without the standard library (requires `alloc`).
- **Handlebars compatibility**: Supports common Handlebars syntax (`{{var}}`, `{{#if}}`, `{{#each}}`, `{{> partial}}`).
- **Extensible**: Supports custom helpers and partials.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
template_engine_rust = { path = "path/to/132-template-engine-rust" }
```

(Note: Once published, this would be a crate version).

To install the CLI tool:

```bash
cargo install --path . --features cli
```

## Usage

### Library

```rust
use template_engine_rust::TemplateEngine;
use serde_json::json;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut engine = TemplateEngine::new();

    // Register a template
    engine.register_template("hello", "Hello, {{name}}!")?;

    // Render
    let data = json!({ "name": "World" });
    let output = engine.render("hello", &data)?;

    println!("{}", output); // Output: Hello, World!
    Ok(())
}
```

### CLI

The project includes a CLI tool for rendering templates from files or stdin.

```bash
# Render a template file with a data file
template-engine template.hbs data.json

# Render from stdin
echo "Hello, {{name}}!" | template-engine -d '{"name": "CLI"}'
```

## Examples

### Variables

Template:
```handlebars
<h1>{{title}}</h1>
<p>By {{author.name}}</p>
```

Data:
```json
{
  "title": "My Article",
  "author": { "name": "Jane Doe" }
}
```

Output:
```html
<h1>My Article</h1>
<p>By Jane Doe</p>
```

### Conditionals (`if` / `unless`)

Template:
```handlebars
{{#if isLoggedIn}}
  Welcome back, {{user}}!
{{else}}
  Please log in.
{{/if}}
```

### Loops (`each`)

Template:
```handlebars
<ul>
  {{#each items}}
    <li>{{this}}</li>
  {{/each}}
</ul>
```

Data:
```json
{ "items": ["Apple", "Banana", "Cherry"] }
```

## Configuration

The engine can be configured via `TemplateEngine::new()`.

- **Partials**: Register partials using `register_partial`.
- **Helpers**: (Planned) Custom helpers can be registered.

## Architecture

The engine uses a 3-stage process:
1. **Lexing**: `logos` creates a stream of tokens from the input string.
2. **Parsing**: A recursive descent parser builds an AST (Abstract Syntax Tree). The AST borrows from the input string (zero-copy).
3. **Rendering**: The AST is traversed with a JSON context to produce the output string.

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.

## License

MIT
