# UUID Generator Webapp

A web application to generate, validate, and inspect UUIDs, ULIDs, and NanoIDs.

## Features
- **Generate**: Create bulk UUIDs (v1, v4, v7), ULIDs, and NanoIDs.
- **Validate**: Check validity of IDs.
- **Inspect**: Extract timestamps from UUID v1/v7 and ULIDs.
- **Copy**: Easy clipboard integration.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables
See `.env.example`.

## Testing
Run E2E tests:
```bash
make test
```
