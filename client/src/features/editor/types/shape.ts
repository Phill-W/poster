import type { BaseElement } from "./element";

export type ShapeCategory = "basic" | "festival" | "other";

export type ShapeKind =
  | "rect"
  | "roundRect"
  | "circle"
  | "triangle"
  | "star"
  | "diamond"
  | "svg";

export type ShapePath = {
  d: string;
  fill?: string;
  fillRule?: CanvasFillRule;
  mode: "fill" | "stroke";
  stroke?: string;
  strokeLinecap?: CanvasLineCap;
  strokeLinejoin?: CanvasLineJoin;
  strokeWidth?: number;
};

export type ShapeElement = BaseElement & {
  type: "shape";
  shapeId: string;
  shapeKind: ShapeKind;
  defaultColor?: string;
  fill: string;
  strokeEnabled: boolean;
  stroke: string;
  strokeWidth: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
  viewBoxX?: number;
  viewBoxY?: number;
  paths?: ShapePath[];
};
