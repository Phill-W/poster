import Konva from "konva";

import type { TextElement } from "../types";

const MIN_TEXT_HEIGHT = 24;

export function measureTextElementHeight(
  element: Pick<
    TextElement,
    | "text"
    | "width"
    | "fontSize"
    | "fontFamily"
    | "fontStyle"
    | "fontWeight"
    | "lineHeight"
    | "letterSpacing"
    | "align"
  >,
) {
  const textNode = new Konva.Text({
    text: element.text || " ",
    width: element.width,
    fontSize: element.fontSize,
    fontFamily: element.fontFamily,
    fontStyle: `${element.fontStyle} ${element.fontWeight}`.trim(),
    lineHeight: element.lineHeight,
    letterSpacing: element.letterSpacing,
    align: element.align,
  });
  const measuredHeight = textNode.height();
  textNode.destroy();

  return Math.max(
    MIN_TEXT_HEIGHT,
    Math.ceil(measuredHeight || element.fontSize * element.lineHeight),
  );
}

export function withMeasuredTextHeight<T extends TextElement>(element: T): T {
  if (element.autoHeight === false) {
    return element;
  }

  return {
    ...element,
    height: measureTextElementHeight(element),
  };
}

export function getTextElementHeight(element: TextElement) {
  return element.autoHeight === false
    ? element.height
    : measureTextElementHeight(element);
}
