# 064-argon2-crypto-wasm

Argon2 password hashing in WebAssembly for client-side password strength validation and local secret derivation. No server-side crypto required.

## Tech Stack
- Rust
- wasm-pack
- argon2 crate
- wasm-bindgen

## Setup
1. `npm install` (in project root, or `cd www && npm install`)
2. `make build` (builds the Wasm package)
3. `make dev` (runs the frontend)

## Testing
- `make test` (runs unit and integration tests)

## License
MIT
