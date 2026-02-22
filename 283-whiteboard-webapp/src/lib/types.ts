export type ShapeType = "rect" | "circle" | "scribble" | "text" | "note";

export interface BaseShape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  rotation?: number;
}

export interface RectShape extends BaseShape {
  type: "rect";
  width: number;
  height: number;
  fill: string;
  stroke?: string;
}

export interface CircleShape extends BaseShape {
  type: "circle";
  radius: number;
  fill: string;
  stroke?: string;
}

export interface ScribbleShape extends BaseShape {
  type: "scribble";
  points: number[];
  stroke: string;
  strokeWidth: number;
}

export interface TextShape extends BaseShape {
  type: "text";
  text: string;
  fontSize: number;
  fill: string;
}

export interface NoteShape extends BaseShape {
  type: "note";
  text: string;
  width: number;
  height: number;
  color: string;
}

export type Shape = RectShape | CircleShape | ScribbleShape | TextShape | NoteShape;

export type Tool = "select" | "pen" | "rect" | "circle" | "text" | "note" | "eraser";

export interface WhiteboardState {
  shapes: Shape[];
  selectedId: string | null;
  tool: Tool;
  drawing: boolean;
}
