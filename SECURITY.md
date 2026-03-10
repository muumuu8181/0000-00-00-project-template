# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within this project, please send an e-mail to the project maintainers. All security vulnerabilities will be promptly addressed.

## Known Security Considerations

### Client-Side Firebase Configuration

This application is a client-side application that interacts directly with Firebase. As such, the Firebase API keys are exposed in the client-side code (`PROTECT/core-system/firebase-config.js`). This is by design for Firebase web applications. Security is enforced through:

1.  **Firebase Security Rules**: Ensure that Firestore and Realtime Database rules are configured to allow access only to authenticated users and to restrict data access appropriately (e.g., users can only read/write their own data).
2.  **Authentication**: All sensitive operations require user authentication.

### Cross-Site Scripting (XSS) Prevention

We have implemented measures to prevent XSS attacks, specifically by sanitizing user input before rendering it to the DOM.
- **HTML Escaping**: User-generated content (e.g., memos, dates) is escaped using an `escapeHtml` utility function before being inserted into the DOM via `innerHTML`.

### Dependency Management

We regularly audit our dependencies for vulnerabilities using `npm audit`. Please ensure you are using the latest dependencies by running `npm install`.

## Security Best Practices for Developers

- Always escape user input before rendering it to the DOM.
- Do not commit sensitive secrets (e.g., service account keys, private keys) to the repository.
- Use environment variables for configuration when possible.
