import type { BaseElement } from "./element";

export type ImageSource = "preset" | "upload" | "ai";

export type ImagePanelMode = "upload" | "ai";

export type ImageFilterName =
  | "none"
  | "grayscale"
  | "sepia"
  | "bright"
  | "contrast"
  | "blur";

export type ImageMaskType = "none" | "circle" | "rounded";

export type ImageStrokeStyle = "solid" | "dashed" | "dotted";

export type ImageAsset = {
  id: string;
  name: string;
  source: ImageSource;
  url: string;
  thumbnailUrl: string;
  ossKey?: string;
  width: number;
  height: number;
  size?: number;
  mimeType?: string;
  prompt?: string;
  style?: string;
  ratio?: string;
  model?: string;
  negativePrompt?: string;
  createdAt: string;
};

export type GenerateImageParams = {
  prompt: string;
  style: string;
  ratio: string;
  width: number;
  height: number;
  model: string;
  negativePrompt?: string;
};

export type ImageStroke = {
  enabled: boolean;
  color: string;
  width: number;
  style: ImageStrokeStyle;
};

export type ImageShadow = {
  enabled: boolean;
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
};

export type ImageElement = BaseElement & {
  type: "image";
  assetId?: string;
  src: string;
  thumbnailSrc?: string;
  ossKey?: string;
  source: ImageSource;
  naturalWidth: number;
  naturalHeight: number;
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  filter: {
    name: ImageFilterName;
    cssValue: string;
  };
  flipX: boolean;
  flipY: boolean;
  mask: {
    type: ImageMaskType;
    borderRadius: number;
  };
  stroke: ImageStroke;
  shadow: ImageShadow;
};
