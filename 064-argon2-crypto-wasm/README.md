# Argon2 Crypto Wasm

Argon2 password hashing in WebAssembly for client-side password strength validation and local secret derivation. No server-side crypto required.

## Features

- **Argon2id Hashing**: Uses the `argon2` crate compiled to WebAssembly.
- **Client-Side Verification**: Verify passwords directly in the browser.
- **Secure Defaults**: Uses secure parameters for Argon2id.

## Prerequisites

- Rust (latest stable)
- `wasm-pack` (install via `npm install -g wasm-pack` or `cargo install wasm-pack`)
- Node.js (v18+)

## Installation

1. Clone the repository.
2. Navigate to `064-argon2-crypto-wasm`.
3. Install dependencies:
   ```bash
   make install
   ```

## Usage

### Build

To build the Wasm module and the frontend:

```bash
make build
```

This generates the Wasm package in `pkg/` and builds the frontend in `www/dist/`.

### Development

To start the development server:

```bash
make dev
```

Open `http://localhost:5173` (or the port shown) in your browser.

### Testing

Run Rust unit tests and Wasm browser tests (requires Chrome/Chromium):

```bash
make test
```

### Linting

Run clippy and rustfmt:

```bash
make lint
```

## Security Note

This library performs password hashing on the client side. While Argon2 is a secure algorithm, client-side hashing has specific use cases:
- **Local Encryption**: Deriving keys for local storage encryption.
- **Password Strength**: Estimating hashing time/cost on the client.
- **Proof of Work**: Client-side challenges.

**Do not** use client-side hashing to replace server-side hashing for authentication unless you understand the implications (e.g., salt management, trust models).

## License

MIT
