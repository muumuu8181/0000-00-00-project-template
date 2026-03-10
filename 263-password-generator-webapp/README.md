# Secure Password Generator

A secure, client-side password generator built with Next.js 15, TypeScript, and Web Crypto API.

## Features

- **Secure Generation**: Uses `crypto.getRandomValues` for cryptographically strong randomness.
- **Customizable**: Configure length, character sets (uppercase, lowercase, numbers, symbols).
- **Pronounceable Mode**: Generates easier-to-remember passwords (e.g., alternating vowels/consonants).
- **Entropy Meter**: Real-time strength estimation using `zxcvbn`.
- **Password History**: Tracks recently generated and copied passwords.
- **Bulk Generation**: Generate multiple passwords at once and download as TXT.
- **Client-Side Only**: No passwords are sent to any server.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Testing**: Playwright
- **Entropy**: zxcvbn

## Setup

1.  Clone the repository.
2.  Navigate to the directory:
    ```bash
    cd 263-password-generator-webapp
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Run the development server:
    ```bash
    npm run dev
    ```
5.  Open [http://localhost:3000](http://localhost:3000).

## Testing

Run E2E tests with Playwright:

```bash
make test
```

## License

MIT
