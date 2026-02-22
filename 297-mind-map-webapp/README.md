# Mind Map Webapp

A simple, interactive mind map creator built with Next.js 15, ReactFlow (@xyflow/react), and Tailwind CSS.

## Features

- **Add Nodes**: Easily add new nodes to expand your ideas.
- **Connect Ideas**: Drag from one node handle to another to create connections.
- **Drag & Drop**: Reposition nodes freely on the canvas.
- **Color Coding**: Organize thoughts by color-coding nodes.
- **Export**: Save your mind map as a PNG image or a JSON file.
- **Keyboard Navigation**: Standard keyboard accessibility.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Library**: React 19
- **Mind Mapping**: @xyflow/react (ReactFlow)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Testing**: Playwright
- **Linting**: ESLint, Prettier

## Setup

1. **Install Dependencies**
   ```bash
   make install
   ```

2. **Run Development Server**
   ```bash
   make dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser.

3. **Build for Production**
   ```bash
   make build
   make start
   ```

4. **Run Tests**
   ```bash
   make test
   ```

## Project Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: React components (MindMap logic).
- `tests/e2e`: Playwright end-to-end tests.

## Usage

- Click the **+** button to add a node.
- Click a node to select it.
- When selected, choose a color from the top palette to change its background.
- Drag from a handle (dot on top/bottom of node) to another node's handle to connect.
- Use the toolbar buttons to export to JSON or PNG.
- Select a node and click the Trash icon to delete it.

## License

MIT
