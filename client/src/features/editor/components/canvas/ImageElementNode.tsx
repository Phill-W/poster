import { useEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { SceneContext } from "konva/lib/Context";
import { Group, Image as KonvaImage, Rect, Text } from "react-konva";

import type { ImageElement, ImageFilterName, ImageStrokeStyle } from "../../types";
import { loadImage } from "../../services/imageLoader.service";

type ImageElementNodeProps = {
  element: ImageElement;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveStart: () => void;
  onMoveEnd: () => void;
  onContextMenu: (id: string, position: { x: number; y: number }) => void;
};

function setStageCursor(
  event: KonvaEventObject<MouseEvent | DragEvent>,
  cursor: string,
) {
  const container = event.target.getStage()?.container();

  if (container) {
    container.style.cursor = cursor;
    container.querySelector("canvas")?.style.setProperty("cursor", cursor);
  }
}

function getStrokeDash(style: ImageStrokeStyle) {
  if (style === "dashed") {
    return [12, 8];
  }

  if (style === "dotted") {
    return [2, 6];
  }

  return undefined;
}

function getFilters(filterName: ImageFilterName) {
  if (filterName === "grayscale") {
    return [Konva.Filters.Grayscale];
  }

  if (filterName === "sepia") {
    return [Konva.Filters.Sepia];
  }

  if (filterName === "bright") {
    return [Konva.Filters.Brighten];
  }

  if (filterName === "contrast") {
    return [Konva.Filters.Contrast];
  }

  if (filterName === "blur") {
    return [Konva.Filters.Blur];
  }

  return [];
}

function ImageElementNode({
  element,
  onSelect,
  onMove,
  onMoveStart,
  onMoveEnd,
  onContextMenu,
}: ImageElementNodeProps) {
  const imageRef = useRef<Konva.Image>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);
  const centerX = element.x + element.width / 2;
  const centerY = element.y + element.height / 2;
  const filterName = element.filter?.name ?? "none";
  const filters = useMemo(() => getFilters(filterName), [filterName]);
  const hasFilter = filters.length > 0;

  useEffect(() => {
    let active = true;

    setHasLoadError(false);
    loadImage(element.src)
      .then((loadedImage) => {
        if (active) {
          setImage(loadedImage);
        }
      })
      .catch(() => {
        if (active) {
          setImage(null);
          setHasLoadError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [element.src]);

  useEffect(() => {
    const node = imageRef.current;

    if (!node) {
      return;
    }

    if (!hasFilter) {
      node.clearCache();
      node.getLayer()?.batchDraw();
      return;
    }

    node.cache();
    node.getLayer()?.batchDraw();
  }, [element.height, element.width, filterName, hasFilter, image]);

  const handleSelect = (event: KonvaEventObject<MouseEvent>) => {
    event.cancelBubble = true;
    onSelect(element.id);
  };

  const handleMove = (event: KonvaEventObject<DragEvent>) => {
    setStageCursor(event, "move");
    onMove(
      element.id,
      event.target.x() - element.width / 2,
      event.target.y() - element.height / 2,
    );
  };

  const clipFunc = (context: SceneContext) => {
    const x = -element.width / 2;
    const y = -element.height / 2;

    if (element.mask.type === "circle") {
      context.beginPath();
      context.ellipse(
        0,
        0,
        element.width / 2,
        element.height / 2,
        0,
        0,
        Math.PI * 2,
      );
      context.closePath();
      return;
    }

    if (element.mask.type === "rounded") {
      const radius = Math.min(
        element.mask.borderRadius,
        element.width / 2,
        element.height / 2,
      );

      context.beginPath();
      context.moveTo(x + radius, y);
      context.lineTo(x + element.width - radius, y);
      context.quadraticCurveTo(x + element.width, y, x + element.width, y + radius);
      context.lineTo(x + element.width, y + element.height - radius);
      context.quadraticCurveTo(
        x + element.width,
        y + element.height,
        x + element.width - radius,
        y + element.height,
      );
      context.lineTo(x + radius, y + element.height);
      context.quadraticCurveTo(x, y + element.height, x, y + element.height - radius);
      context.lineTo(x, y + radius);
      context.quadraticCurveTo(x, y, x + radius, y);
      context.closePath();
    }
  };

  return (
    <Group
      x={centerX}
      y={centerY}
      rotation={element.rotation}
      opacity={element.opacity}
      draggable
      onMouseEnter={(event) => setStageCursor(event, "move")}
      onMouseLeave={(event) => setStageCursor(event, "")}
      onMouseDown={handleSelect}
      onContextMenu={(event) => {
        event.evt.preventDefault();
        event.cancelBubble = true;
        onSelect(element.id);
        onContextMenu(element.id, {
          x: event.evt.clientX,
          y: event.evt.clientY,
        });
      }}
      onDragStart={() => {
        onMoveStart();
      }}
      onDragMove={handleMove}
      onDragEnd={(event) => {
        handleMove(event);
        onMoveEnd();
      }}
    >
      <Group clipFunc={element.mask.type === "none" ? undefined : clipFunc}>
        {image ? (
          <KonvaImage
            ref={imageRef}
            image={image}
            x={element.flipX ? element.width / 2 : -element.width / 2}
            y={element.flipY ? element.height / 2 : -element.height / 2}
            width={element.width}
            height={element.height}
            scaleX={element.flipX ? -1 : 1}
            scaleY={element.flipY ? -1 : 1}
            filters={filters}
            blurRadius={filterName === "blur" ? 4 : 0}
            brightness={filterName === "bright" ? 0.16 : 0}
            contrast={filterName === "contrast" ? 24 : 0}
            shadowEnabled={element.shadow.enabled}
            shadowColor={element.shadow.color}
            shadowBlur={element.shadow.blur}
            shadowOffsetX={element.shadow.offsetX}
            shadowOffsetY={element.shadow.offsetY}
          />
        ) : (
          <Rect
            x={-element.width / 2}
            y={-element.height / 2}
            width={element.width}
            height={element.height}
            fill="#f1f5f9"
            shadowEnabled={element.shadow.enabled}
            shadowColor={element.shadow.color}
            shadowBlur={element.shadow.blur}
            shadowOffsetX={element.shadow.offsetX}
            shadowOffsetY={element.shadow.offsetY}
          />
        )}
        {hasLoadError ? (
          <Text
            x={-element.width / 2}
            y={-10}
            width={element.width}
            align="center"
            text="图片加载失败"
            fill="#64748b"
            fontSize={14}
            listening={false}
          />
        ) : null}
      </Group>
      {element.stroke.enabled ? (
        <Rect
          x={-element.width / 2}
          y={-element.height / 2}
          width={element.width}
          height={element.height}
          cornerRadius={
            element.mask.type === "rounded" ? element.mask.borderRadius : 0
          }
          stroke={element.stroke.color}
          strokeWidth={element.stroke.width}
          dash={getStrokeDash(element.stroke.style)}
          listening={false}
        />
      ) : null}
    </Group>
  );
}

export default ImageElementNode;
