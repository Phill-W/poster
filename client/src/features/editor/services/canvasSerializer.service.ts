import type { CanvasConfig, EditorElement } from "../types";

export type SerializedCanvas = {
  canvas: CanvasConfig;
  elements: EditorElement[];
};

export function serializeCanvas(
  canvas: CanvasConfig,
  elements: EditorElement[],
): SerializedCanvas {
  return {
    canvas,
    elements,
  };
}
