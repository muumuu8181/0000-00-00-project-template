# Architecture

## Overview

The application is a Single Page Application (SPA) built with Next.js 15 App Router.
The core component is `MindMap.tsx`, which leverages `@xyflow/react` (formerly ReactFlow) to render the canvas, nodes, and edges.

## Components

### `MindMap` (`src/components/MindMap.tsx`)
- **Responsibility**: Main logic controller.
- **State**:
  - `nodes`: Array of node objects (id, position, data, style).
  - `edges`: Array of connection objects (id, source, target).
  - `selectedNodeId`: ID of the currently selected node.
- **Hooks**:
  - `useNodesState`: Manages node updates efficiently.
  - `useEdgesState`: Manages edge updates efficiently.
  - `useReactFlow`: Accesses internal instance for view manipulation and data retrieval.
- **Features**:
  - `onConnect`: Adds new edges.
  - `addNode`: Generates a new node object.
  - `updateNodeColor`: Updates style of the selected node.
  - `exportJson`: Serializes state to JSON file.
  - `exportPng`: Captures DOM element to PNG using `html-to-image`.

### `Page` (`src/app/page.tsx`)
- **Responsibility**: Layout container.
- **Structure**: Header + MindMap container.

### `Layout` (`src/app/layout.tsx`)
- **Responsibility**: Global styles and metadata.

## Data Flow

1. **User Interaction**: User clicks "Add Node" or drags handle.
2. **Event Handling**: ReactFlow triggers `onNodesChange`, `onEdgesChange`, or `onConnect`.
3. **State Update**: `useNodesState` / `useEdgesState` updates the internal store.
4. **Re-render**: ReactFlow re-renders the canvas with new nodes/edges.
5. **Export**: State is read directly via `getNodes()` and `getEdges()` and converted to file blob.

## Testing Strategy

- **E2E (Playwright)**: Verifies critical user flows in a real browser environment.
  - Ensures nodes appear.
  - Ensures connections can be made via drag-and-drop.
  - Ensures interactions like color change update the DOM.
  - Ensures export triggers download event.

## Styling

- **Tailwind CSS**: Utility-first CSS for layout and component styling.
- **ReactFlow Styles**: Standard library styles imported in `MindMap.tsx`.
