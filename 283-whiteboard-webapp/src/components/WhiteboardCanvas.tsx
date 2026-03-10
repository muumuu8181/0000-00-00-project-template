"use client";

import React, { useEffect, useState, useRef } from "react";
import { Stage, Layer } from "react-konva";
import { useWhiteboard } from "@/hooks/useWhiteboard";
import { ShapeRenderer } from "./ShapeRenderer";
import { Toolbar } from "./Toolbar";
import { saveAs } from "file-saver";
import { Shape } from "@/lib/types";

export default function WhiteboardCanvas() {
  const stageRef = useRef<any>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const {
    shapes,
    tool,
    setTool,
    selectedId,
    setSelectedId,
    undo,
    redo,
    canUndo,
    canRedo,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    updateShape
  } = useWhiteboard();

  useEffect(() => {
    setSize({ width: window.innerWidth, height: window.innerHeight });
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleExport = () => {
    if (!stageRef.current) return;
    const uri = stageRef.current.toDataURL();
    saveAs(uri, "whiteboard.png");
  };

  // Improved selection handler to handle groups
  const onStageMouseDown = (e: any) => {
      // Check if we need to help selection for groups (Note)
      // Although handleMouseDown in hook tries, the hook doesn't have reference to Konva nodes easily for traversal
      // unless we passed logic there.
      // But wait, the hook receives the event `e`. `e.target` is the Konva node.
      // So the hook can call `e.target.getParent()`.
      // So the hook logic I planned is valid. I'll stick to the hook logic.
      handleMouseDown(e);
  };

  return (
    <div className="w-full h-screen bg-white relative overflow-hidden">
      <Toolbar
        tool={tool}
        setTool={setTool}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        onExport={handleExport}
      />
      <Stage
        width={size.width}
        height={size.height}
        onMouseDown={onStageMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        ref={stageRef}
        className="bg-slate-50 touch-none"
      >
        <Layer>
          {shapes.map((shape) => (
            <ShapeRenderer
              key={shape.id}
              shape={shape}
              isSelected={shape.id === selectedId}
              draggable={tool === "select"}
              onSelect={setSelectedId}
              onChange={updateShape}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
