import type { BaseElement } from "./element";

export type TextElement = BaseElement & {
  type: "text";
  autoHeight: boolean;
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  textDecoration: "" | "underline" | "line-through";
  align: "left" | "center" | "right";
  letterSpacing: number;
  lineHeight: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
};
