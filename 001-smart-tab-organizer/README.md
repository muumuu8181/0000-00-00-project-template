# Smart Tab Organizer

A Chrome Extension built with Plasmo, React, and TypeScript that automatically organizes your tabs into groups based on their domain.

## Features
- **Auto-grouping**: Automatically groups tabs as you browse.
- **Manual Control**: Toggle auto-grouping or group instantly via popup.

## Prerequisites
- Node.js 18+
- npm

## Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `build/chrome-mv3-dev` folder

## Building for Production

```bash
npm run build
```

## Testing

Run unit tests with Vitest:

```bash
npm run test
```

## Linting

```bash
npm run lint
```
