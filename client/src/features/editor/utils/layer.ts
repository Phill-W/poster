import type { EditorElement } from "../types";

export function getNextZIndex(elements: EditorElement[]) {
  return elements.length === 0
    ? 1
    : Math.max(...elements.map((element) => element.zIndex)) + 1;
}
