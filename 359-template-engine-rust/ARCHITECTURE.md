# Architecture

This project implements a minimal Mustache-compatible template engine in Rust.

## Core Components

### 1. Parser (`src/parser.rs`)
Uses `nom` parser combinators to parse the template source string into an Abstract Syntax Tree (AST).
- `nom` provides efficient, zero-copy parsing where possible, though we currently copy strings into `Node`s for simplicity.
- The parser handles Mustache tags (`{{...}}`) and raw text.
- Returns a `Vec<Node>`.

### 2. AST (`src/ast.rs`)
The AST is a simple recursive enum `Node`:
- `Text`: Literal strings.
- `Variable`: `{{ key }}`
- `Section`: `{{# key }} ... {{/ key }}` (contains children nodes).
- `Inverted`: `{{^ key }} ... {{/ key }}` (contains children nodes).
- `Partial`: `{{> key }}`.

### 3. Data Model (`src/data.rs`)
- `Value`: An enum representing JSON-like data (String, Boolean, Array, Map) plus Lambdas (closures).
- `Context`: A stack-based scope manager. It holds references to `Value`s.
  - When entering a section (Array iteration or Map), a new scope is pushed onto the stack.
  - Variable lookup traverses the stack from top to bottom.
  - Supports `.` for current context.

### 4. Engine (`src/engine.rs`)
- `Template`: The main struct holding the AST (`Vec<Node>`) and registered partials (`HashMap<String, Template>`).
- `compile`: Parses source string into `Template`.
- `render`: Takes a root `Value` (usually a Map), creates a `Context`, and traverses the AST.
  - **Sections**: Iterates Arrays, enters Maps, or checks Boolean truthiness.
  - **Inverted**: Checks falsiness (None, false, empty list).
  - **Partials**: Looks up template in registry and renders its AST in the *current* context.
  - **Lambdas**: Executes the closure with rendered inner text.

## Algorithm Complexity

- **Parsing**: O(N) where N is template length (single pass).
- **Rendering**: O(M * D) where M is the number of nodes in AST (expanded by loops) and D is the depth of the context stack (variable lookup).
  - Variable lookup is linear in stack depth.
  - In practice, D is small.

## Design Choices

- **`nom`**: Chosen for robustness and maintainability over regex-based parsing.
- **`Arc<dyn Fn>` for Lambdas**: Allows cloning `Value`s easily while supporting thread-safe closures.
- **Strict strictness**: The engine fails fast on parse errors but is lenient on missing variables (renders nothing), adhering to Mustache philosophy.
