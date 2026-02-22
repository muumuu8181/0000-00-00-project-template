# JSON Schema Validator (WASM)

A client-side JSON Schema validator compiled to WebAssembly. Validates large payloads with detailed error paths and human-readable messages.

## Features
- **Strict Validation**: Uses `jsonschema` (Draft 7/2020-12).
- **Fast**: Compiled to WebAssembly for high performance.
- **Client-Side**: Runs in the browser without server roundtrips.
- **Detailed Errors**: Returns specific error paths and messages.

## Usage

```javascript
import init, { validate } from './pkg/json_schema_validator_wasm.js';

async function run() {
    await init();

    const schema = {
        "type": "object",
        "properties": {
            "name": { "type": "string" }
        },
        "required": ["name"]
    };

    const instance = { "name": "Alice" };

    const result = validate(schema, instance);

    if (result.valid) {
        console.log("Valid!");
    } else {
        console.error("Invalid:", result.errors);
    }
}
run();
```

## Development

- **Build**: `make build`
- **Test**: `make test`
- **Lint**: `make lint`

## License
MIT
