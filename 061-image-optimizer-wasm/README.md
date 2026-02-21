# 061-image-optimizer-wasm

A client-side image optimizer built with Rust, WebAssembly, and TypeScript. It allows resizing, compressing, and converting images (JPEG, PNG, WebP) directly in the browser without uploading to a server.

## Features

- **Format Conversion:** JPEG, PNG, WebP.
- **Resize:** Custom width/height (maintaining aspect ratio or not).
- **Compression:** Adjustable quality level.
- **Pure Client-Side:** No server uploads, ensuring privacy.

## Prerequisites

- Rust (stable)
- Node.js (LTS recommended)
- `wasm-pack` (installed via npm or globally)

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Run development server:
    ```bash
    npm run dev
    # or
    make dev
    ```

3.  Build for production:
    ```bash
    npm run build
    # or
    make build
    ```

4.  Run tests:
    ```bash
    make test
    ```

## Architecture

- **Rust:** Core image processing logic using `image` crate.
- **WebAssembly:** Interface between Rust and JS via `wasm-bindgen`.
- **TypeScript:** Frontend UI logic.
- **Vite:** Bundler and dev server.

## License

MIT
