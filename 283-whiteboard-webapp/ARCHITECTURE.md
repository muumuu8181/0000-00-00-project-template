# Architecture

This document describes the high-level architecture of the `283-whiteboard-webapp`.

## Overview

The application is a Single Page Application (SPA) built using Next.js 15 (App Router). It utilizes `react-konva` for rendering the whiteboard canvas, which operates on the HTML5 `<canvas>` element. State management is handled by custom React hooks.

## Component Structure

```
src/
  app/
    page.tsx          # Main entry point (Server Component -> Client Wrapper)
    layout.tsx        # Root layout (HTML structure, fonts)
  components/
    Whiteboard.tsx    # Dynamic Import Wrapper (Client Component)
    WhiteboardCanvas.tsx # Main Canvas Logic (State + Stage)
    Toolbar.tsx       # Tool selection UI
    ShapeRenderer.tsx # Renders individual shapes (Rect, Circle, Line, etc.)
    ui/               # Reusable UI components (Button, Input)
  hooks/
    useWhiteboard.ts  # Main logic controller (Tools, Mouse Events)
    useHistory.ts     # Undo/Redo stack management
  lib/
    types.ts          # TypeScript interfaces (Shape, Tool, State)
```

## Data Flow

1.  **User Interaction**: User selects a tool from the `Toolbar`.
2.  **State Update**: `useWhiteboard` hook handles mouse events (`MouseDown`, `MouseMove`, `MouseUp`) on the `Stage`.
3.  **History**: New shapes or updates are pushed to the `useHistory` stack, enabling Undo/Redo.
4.  **Rendering**: `WhiteboardCanvas` iterates over the `shapes` array and renders `ShapeRenderer` components.
5.  **Konva**: `react-konva` updates the underlying Canvas.

## State Management

The core state is an array of `Shape` objects:

```typescript
type Shape = RectShape | CircleShape | ScribbleShape | TextShape | NoteShape;
```

- **Drawing**:
    - `MouseDown`: Creates a new shape and pushes to history.
    - `MouseMove`: Updates the current shape properties (e.g., width/height, points).
    - `MouseUp`: Finalizes the shape.
- **Selection**: Clicking a shape sets `selectedId`. Dragging (Move tool) updates the shape's position.
- **Export**: The `Stage` reference is used to generate a Data URL (PNG) which is downloaded via `file-saver`.

## Testing Strategy

- **E2E Tests**: Playwright is used to simulate user interactions in a real browser environment.
    - Located in `tests/e2e/`.
    - Tests cover: Drawing, Tool switching, Undo/Redo, Export.
    - CI runs these tests on every push.

## Deployment

- **Build**: `make build` (Standard Next.js build).
- **Environment**: Requires Node.js 18+ (Next.js 15).
