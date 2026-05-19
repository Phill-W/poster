export type BackgroundMode = "color" | "image";

export type CanvasConfig = {
  width: number;
  height: number;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  backgroundImage: string | null;
};
