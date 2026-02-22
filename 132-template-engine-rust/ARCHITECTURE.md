# Architecture

## Overview
This template engine follows a classic interpreter architecture:
1. **Lexing**: Input string -> Stream of tokens.
2. **Parsing**: Stream of tokens -> Abstract Syntax Tree (AST).
3. **Rendering**: AST + Data Context -> Output string.

## Components

### 1. Lexer (`src/lexer.rs`)
- Uses `logos` crate for high-performance, zero-copy tokenization.
- Emits tokens like `OpenBlock`, `CloseBlock`, `Identifier`, `Text`.
- Handles raw text vs. template tags distinctions.

### 2. Parser (`src/parser.rs`)
- Recursive descent parser.
- Consumes tokens and constructs an AST.
- **Zero-copy**: AST nodes hold references (`&str`) to the original template string where possible, minimizing allocations.
- AST Nodes:
  - `Text`: Static text content.
  - `Variable`: `{{ path.to.var }}`
  - `Section` (Block): `{{#if var}} ... {{/if}}`, `{{#each items}} ... {{/each}}`
  - `InvertedSection`: `{{^if var}} ... {{/if}}`
  - `Partial`: `{{> partial_name}}`

### 3. AST (`src/ast.rs`)
- Defined as an enum `Node<'a>`.
- Lifetimes ensure references do not outlive the input string.

### 4. Renderer (`src/renderer.rs`)
- Traverses the AST.
- Maintains a context stack (scope).
- Resolves variables against the provided JSON data (`serde_json::Value`).
- Executes built-in helpers (`if`, `unless`, `each`, `with`).
- Calls custom helpers if registered.

### 5. Helper Registry
- Allows registering custom logic.
- Helpers receive arguments and the current context.

## Design Decisions

- **Zero-copy Parsing**: Chosen for performance and memory efficiency. The AST does not own the string data, it points to slices of the input.
- **`serde_json` for Context**: Allows flexible, schema-less data input, compatible with most Rust web frameworks.
- **`no_std` Compatibility**: Core logic depends only on `core` and `alloc`, enabling usage in embedded or WASM environments (though `serde_json` requires `alloc`).

## Data Flow

```
[Template String] -> (Lexer) -> [Token Stream] -> (Parser) -> [AST]
                                                                |
[JSON Data] --------------------------------------------------> (Renderer) -> [Output String]
```
