# Architecture

## Overview

The application is a single-page application (SPA) built with Next.js App Router. All logic resides on the client side to ensure security and privacy.

## Component Structure

```
src/
  app/
    page.tsx            # Main controller, manages global state (password, history, options)
  components/
    PasswordDisplay.tsx # Displays current password, strength meter, copy button
    ConfigurationForm.tsx # Settings for password generation
    HistoryList.tsx     # List of recent passwords
    BulkGenerator.tsx   # Bulk generation view
  lib/
    password-generator.ts # Core generation logic (Web Crypto API)
    entropy.ts          # Wrapper around zxcvbn
    utils.ts            # Utility functions (cn)
```

## Data Flow

1.  **State**: `Home` component holds `options`, `password`, and `history` state.
2.  **Generation**:
    - `ConfigurationForm` updates `options`.
    - `useEffect` in `Home` triggers `generatePassword` when options change (preview).
    - "Regenerate" button triggers `generatePassword` and adds to `history`.
    - "Copy" triggers adding current password to `history`.
3.  **Entropy**: `PasswordDisplay` calculates entropy using `entropy.ts` whenever `password` prop changes.
4.  **Bulk**: `BulkGenerator` uses the same `options` but manages its own generation loop and state.

## Security

- **Randomness**: Relies on `window.crypto.getRandomValues()` which provides cryptographically strong random values.
- **Privacy**: No API calls are made to generate or store passwords. `zxcvbn` runs locally.
