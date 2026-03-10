# Smart Tab Organizer

A Chrome Extension to automatically group and organize browser tabs using smart classification (domain/topic).

## Features
- **Auto-grouping**: Groups tabs by domain/website.
- **Organization**: One-click cleanup of your browser window.
- **Ungroup**: Easily restore tabs to a flat list.
- **Privacy**: Processing happens locally (heuristic) or via configured API (optional).

## Tech Stack
- TypeScript
- React
- Plasmo Framework (Manifest V3)
- Tailwind CSS
- Vitest

## Setup & Development

1. **Install dependencies:**
   ```bash
   make install
   # or
   npm install
   ```

2. **Run development server:**
   ```bash
   make dev
   # or
   npm run dev
   ```
   Load the extension in Chrome from `build/chrome-mv3-dev`.

3. **Run tests:**
   ```bash
   make test
   ```

4. **Build for production:**
   ```bash
   make build
   ```
   The artifact will be in `build/chrome-mv3-prod`.

## Configuration
See `.env.example` for environment variables.
