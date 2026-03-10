import React from "react";
import { Rect, Circle, Line, Text, Group } from "react-konva";
import { Shape, RectShape, CircleShape, ScribbleShape, TextShape, NoteShape } from "@/lib/types";

interface ShapeRendererProps {
  shape: Shape;
  isSelected: boolean;
  draggable: boolean;
  onSelect: (id: string) => void;
  onChange: (id: string, newAttrs: Partial<Shape>) => void;
}

export function ShapeRenderer({
  shape,
  isSelected,
  draggable,
  onSelect,
  onChange,
}: ShapeRendererProps) {
  const handleDragEnd = (e: any) => {
    onChange(shape.id, {
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const commonProps = {
    id: shape.id,
    onClick: (e: any) => {
        // Stop propagation so stage doesn't deselect immediately
        // e.cancelBubble = true; // Konva way?
        onSelect(shape.id);
    },
    onTap: () => onSelect(shape.id),
    draggable: draggable,
    onDragEnd: handleDragEnd,
  };

  // Add visual feedback for selection
  const selectionProps = isSelected ? {
    stroke: "blue", // Override stroke for selection indication if needed, or better: shadow
    shadowColor: "blue",
    shadowBlur: 10,
    shadowOpacity: 0.5,
    shadowEnabled: true
  } : {
      shadowEnabled: false
  };

  switch (shape.type) {
    case "rect":
      return (
        <Rect
          {...commonProps}
          {...selectionProps}
          x={shape.x}
          y={shape.y}
          width={(shape as RectShape).width}
          height={(shape as RectShape).height}
          fill={(shape as RectShape).fill}
          stroke={(shape as RectShape).stroke || "black"}
          strokeWidth={2}
        />
      );
    case "circle":
      return (
        <Circle
          {...commonProps}
          {...selectionProps}
          x={shape.x}
          y={shape.y}
          radius={(shape as CircleShape).radius}
          fill={(shape as CircleShape).fill}
          stroke={(shape as CircleShape).stroke || "black"}
          strokeWidth={2}
        />
      );
    case "scribble":
      return (
        <Line
          {...commonProps}
          {...selectionProps}
          points={(shape as ScribbleShape).points}
          stroke={(shape as ScribbleShape).stroke}
          strokeWidth={(shape as ScribbleShape).strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          x={shape.x}
          y={shape.y}
        />
      );
    case "text":
      return (
        <Text
          {...commonProps}
          {...selectionProps}
          x={shape.x}
          y={shape.y}
          text={(shape as TextShape).text}
          fontSize={(shape as TextShape).fontSize}
          fill={(shape as TextShape).fill}
        />
      );
    case "note":
      return (
        <Group
            {...commonProps}
            x={shape.x}
            y={shape.y}
        >
            <Rect
                {...selectionProps}
                width={(shape as NoteShape).width}
                height={(shape as NoteShape).height}
                fill={(shape as NoteShape).color}
                shadowColor="black"
                shadowBlur={5}
                shadowOpacity={0.1}
                shadowOffsetX={2}
                shadowOffsetY={2}
            />
            <Text
                x={10}
                y={10}
                width={(shape as NoteShape).width - 20}
                text={(shape as NoteShape).text}
                fontSize={14}
                fill="black"
                fontFamily="sans-serif"
            />
        </Group>
      );
    default:
      return null;
  }
}
