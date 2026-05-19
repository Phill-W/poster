import { useEffect, useState } from "react";
import { Image as KonvaImage, Rect } from "react-konva";

import type { CanvasConfig } from "../../types";

type CanvasBackgroundProps = {
  canvas: CanvasConfig;
};

function CanvasBackground({ canvas }: CanvasBackgroundProps) {
  const backgroundImageSource =
    canvas.backgroundMode === "image" ? canvas.backgroundImage : null;
  const [loadedBackground, setLoadedBackground] = useState<{
    image: HTMLImageElement;
    source: string;
  } | null>(null);
  const visibleBackgroundImage =
    loadedBackground?.source === backgroundImageSource
      ? loadedBackground.image
      : null;

  useEffect(() => {
    if (!backgroundImageSource) {
      return;
    }

    const image = new window.Image();

    image.onload = () => {
      setLoadedBackground({
        image,
        source: backgroundImageSource,
      });
    };
    image.onerror = () => {
      setLoadedBackground(null);
    };
    image.src = backgroundImageSource;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [backgroundImageSource]);

  return (
    <>
      <Rect
        x={0}
        y={0}
        width={canvas.width}
        height={canvas.height}
        fill={canvas.backgroundColor}
        listening={false}
      />
      {visibleBackgroundImage ? (
        <KonvaImage
          x={0}
          y={0}
          width={canvas.width}
          height={canvas.height}
          image={visibleBackgroundImage}
          listening={false}
        />
      ) : null}
    </>
  );
}

export default CanvasBackground;
