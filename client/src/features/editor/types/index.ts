import type { ImageElement } from "./image";
import type { ShapeElement } from "./shape";
import type { TextElement } from "./text";

export type { BackgroundMode, CanvasConfig } from "./canvas";
export type { BaseElement, ElementType } from "./element";
export type {
  GenerateImageParams,
  ImageAsset,
  ImageElement,
  ImageFilterName,
  ImageMaskType,
  ImagePanelMode,
  ImageShadow,
  ImageSource,
  ImageStroke,
  ImageStrokeStyle,
} from "./image";
export type {
  ShapeCategory,
  ShapeElement,
  ShapeKind,
  ShapePath,
} from "./shape";
export type { TextElement } from "./text";

export type EditorElement = TextElement | ShapeElement | ImageElement;
export type MaterialTab = "text" | "shape" | "image";
export type EditorTool = "select" | "text" | "shape" | "image";
