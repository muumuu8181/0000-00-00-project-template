"use client";

import React from "react";
import { Tool } from "@/lib/types";
import { Button } from "./ui/Button";
import {
  MousePointer2,
  Pencil,
  Square,
  Circle,
  Type,
  StickyNote,
  Undo2,
  Redo2,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onExport: () => void;
}

export function Toolbar({
  tool,
  setTool,
  undo,
  redo,
  canUndo,
  canRedo,
  onExport,
}: ToolbarProps) {
  const tools: { value: Tool; icon: React.ReactNode; label: string }[] = [
    { value: "select", icon: <MousePointer2 className="h-4 w-4" />, label: "Select" },
    { value: "pen", icon: <Pencil className="h-4 w-4" />, label: "Pen" },
    { value: "rect", icon: <Square className="h-4 w-4" />, label: "Rectangle" },
    { value: "circle", icon: <Circle className="h-4 w-4" />, label: "Circle" },
    { value: "text", icon: <Type className="h-4 w-4" />, label: "Text" },
    { value: "note", icon: <StickyNote className="h-4 w-4" />, label: "Note" },
  ];

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-2 bg-white rounded-lg shadow-lg border border-slate-200">
      <div className="flex items-center gap-1 border-r border-slate-200 pr-2 mr-2">
        {tools.map((t) => (
          <Button
            key={t.value}
            className={cn(
              "h-9 w-9 p-0",
              tool === t.value ? "bg-slate-900 text-white" : "bg-transparent text-slate-700 hover:bg-slate-100"
            )}
            onClick={() => setTool(t.value)}
            title={t.label}
          >
            {t.icon}
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <Button
          className="h-9 w-9 p-0 bg-transparent text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          onClick={undo}
          disabled={!canUndo}
          title="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          className="h-9 w-9 p-0 bg-transparent text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          onClick={redo}
          disabled={!canRedo}
          title="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="w-px h-6 bg-slate-200 mx-1" />
      <Button
        className="h-9 w-9 p-0 bg-transparent text-slate-700 hover:bg-slate-100"
        onClick={onExport}
        title="Export PNG"
      >
        <Download className="h-4 w-4" />
      </Button>
    </div>
  );
}
