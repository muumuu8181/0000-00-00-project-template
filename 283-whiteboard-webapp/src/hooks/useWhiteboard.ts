import { useState, useRef } from "react";
import { nanoid } from "nanoid";
import { Shape, Tool, ScribbleShape, RectShape, CircleShape, TextShape, NoteShape } from "../lib/types";
import { useHistory } from "./useHistory";

export function useWhiteboard() {
  const [tool, setTool] = useState<Tool>("pen");
  const { state: shapes, set: setShapes, undo, redo, canUndo, canRedo, push } = useHistory<Shape[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isDrawing = useRef(false);
  const currentShapeId = useRef<string | null>(null);

  const handleMouseDown = (e: any) => {
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos) return;

    // If clicking on a shape with select tool, select it
    if (tool === "select") {
      let clickedId = e.target.attrs.id;

      // Check if we hit a shape directly
      let shape = shapes.find(s => s.id === clickedId);

      // If not, check parent (e.g. for Group based shapes like Note)
      if (!shape) {
          const parent = e.target.getParent();
          if (parent && parent.attrs.id) {
              const parentShape = shapes.find(s => s.id === parent.attrs.id);
              if (parentShape) {
                  clickedId = parent.attrs.id;
                  shape = parentShape;
              }
          }
      }

      if (shape) {
        setSelectedId(clickedId);
      } else {
        setSelectedId(null);
      }
      return;
    }

    // Start drawing
    isDrawing.current = true;
    const id = nanoid();
    currentShapeId.current = id;

    let newShape: Shape | null = null;

    if (tool === "pen") {
      newShape = {
        id,
        type: "scribble",
        points: [pos.x, pos.y],
        stroke: "black",
        strokeWidth: 2,
        x: 0,
        y: 0,
      };
    } else if (tool === "rect") {
      newShape = {
        id,
        type: "rect",
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        fill: "transparent",
        stroke: "black",
      };
    } else if (tool === "circle") {
      newShape = {
        id,
        type: "circle",
        x: pos.x,
        y: pos.y,
        radius: 0,
        fill: "transparent",
        stroke: "black",
      };
    } else if (tool === "text") {
       newShape = {
           id,
           type: "text",
           x: pos.x,
           y: pos.y,
           text: "Double click to edit",
           fontSize: 20,
           fill: "black"
       };
       isDrawing.current = false;
    } else if (tool === "note") {
        newShape = {
            id,
            type: "note",
            x: pos.x,
            y: pos.y,
            text: "New Note",
            width: 150,
            height: 150,
            color: "#fff740"
        };
        isDrawing.current = false;
    }

    if (newShape) {
        // Push the new state to history immediately
        // The previous state is preserved in 'past' automatically by push
        push([...shapes, newShape]);
        setSelectedId(id);
    }
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current || !currentShapeId.current) return;

    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos) return;

    setShapes(shapes.map(shape => {
      if (shape.id !== currentShapeId.current) return shape;

      if (shape.type === "scribble") {
        return { ...shape, points: [...shape.points, pos.x, pos.y] };
      } else if (shape.type === "rect") {
        return {
            ...shape,
            width: pos.x - shape.x,
            height: pos.y - shape.y
        };
      } else if (shape.type === "circle") {
          const dx = pos.x - shape.x;
          const dy = pos.y - shape.y;
          const radius = Math.sqrt(dx*dx + dy*dy);
          return { ...shape, radius };
      }
      return shape;
    }));
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    currentShapeId.current = null;
  };

  const updateShape = (id: string, attrs: Partial<Shape>) => {
      // Use push to save history for updates (like drag end or property change)
      // But we need to distinguish between continuous updates (drag) and final commit.
      // For now, let's assume this is called on dragEnd or change.
      const newShapes = shapes.map(s => s.id === id ? { ...s, ...attrs } as Shape : s);
      push(newShapes);
  };

  return {
      shapes,
      selectedId,
      setSelectedId,
      tool,
      setTool,
      undo,
      redo,
      canUndo,
      canRedo,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      updateShape,
      setShapes // expose for drag operations from components
  };
}
