# Whiteboard Webapp

A simple collaborative whiteboard application built with Next.js 15, TypeScript, Konva.js, and Tailwind CSS.

## Features

- **Draw**: Freehand drawing with the Pen tool.
- **Shapes**: Add Rectangles and Circles.
- **Sticky Notes**: Add sticky notes with text.
- **Text**: Add simple text labels.
- **Selection**: Click to select shapes to move them (drag) or edit properties.
- **Undo/Redo**: Full history support for all actions.
- **Export**: Export the whiteboard content as a PNG image.

## Setup

1. **Install Dependencies**:
   ```bash
   make install
   ```

2. **Run Development Server**:
   ```bash
   make dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

3. **Run Tests (E2E)**:
   ```bash
   make test
   ```

4. **Build for Production**:
   ```bash
   make build
   ```

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Canvas Library**: Konva.js / react-konva
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Testing**: Playwright
- **CI**: GitHub Actions

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details on the internal structure.

## Screenshots

*(Placeholder for screenshots)*
- **Toolbar**: Located at the top, allowing tool selection.
- **Canvas**: Infinite drawing area (currently viewport sized).
