import type { KonvaEventObject } from "konva/lib/Node";
import { Group, Path } from "react-konva";

import type { ShapeElement } from "../../types";

type ShapeElementNodeProps = {
  element: ShapeElement;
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

function getShapeShadowStyle(element: ShapeElement) {
  return {
    shadowEnabled: element.shadowEnabled,
    shadowColor: element.shadowColor,
    shadowBlur: element.shadowBlur,
    shadowOffsetX: element.shadowOffsetX,
    shadowOffsetY: element.shadowOffsetY,
  };
}

function ShapeElementNode({
  element,
  onSelect,
  onMove,
  onMoveStart,
  onMoveEnd,
  onContextMenu,
}: ShapeElementNodeProps) {
  const shadowStyle = getShapeShadowStyle(element);
  const centerX = element.x + element.width / 2;
  const centerY = element.y + element.height / 2;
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
  const groupProps = {
    x: centerX,
    y: centerY,
    rotation: element.rotation,
    opacity: element.opacity,
    draggable: true,
    onMouseEnter: (event: KonvaEventObject<MouseEvent>) => {
      setStageCursor(event, "move");
    },
    onMouseLeave: (event: KonvaEventObject<MouseEvent>) => {
      setStageCursor(event, "");
    },
    onMouseDown: handleSelect,
    onContextMenu: (event: KonvaEventObject<MouseEvent>) => {
      event.evt.preventDefault();
      event.cancelBubble = true;
      onSelect(element.id);
      onContextMenu(element.id, {
        x: event.evt.clientX,
        y: event.evt.clientY,
      });
    },
    onDragStart: () => {
      onMoveStart();
    },
    onDragMove: handleMove,
    onDragEnd: (event: KonvaEventObject<DragEvent>) => {
      handleMove(event);
      onMoveEnd();
    },
  };

  const scaleX = element.width / (element.viewBoxWidth ?? element.width);
  const scaleY = element.height / (element.viewBoxHeight ?? element.height);
  const offsetX = (element.viewBoxX ?? 0) * scaleX;
  const offsetY = (element.viewBoxY ?? 0) * scaleY;
  const shouldUseOriginalColors =
    !element.defaultColor || element.fill === element.defaultColor;

  return (
    <Group {...groupProps}>
      <Group
        x={-element.width / 2 - offsetX}
        y={-element.height / 2 - offsetY}
        scaleX={scaleX}
        scaleY={scaleY}
      >
        {element.paths?.map((path) => (
          <Path
            key={path.d}
            data={path.d}
            fill={
              shouldUseOriginalColors
                ? path.fill ?? (path.mode === "fill" ? element.fill : undefined)
                : path.mode === "fill"
                  ? element.fill
                  : undefined
            }
            fillRule={path.fillRule}
            stroke={
              shouldUseOriginalColors
                ? path.stroke ?? (path.mode === "stroke" ? element.fill : undefined)
                : path.mode === "stroke"
                  ? element.fill
                  : undefined
            }
            strokeWidth={path.strokeWidth}
            lineCap={path.strokeLinecap}
            lineJoin={path.strokeLinejoin}
            {...shadowStyle}
          />
        ))}
        {element.strokeEnabled
          ? element.paths?.map((path) => (
              <Path
                key={`${path.d}-stroke`}
                data={path.d}
                fill={undefined}
                stroke={element.stroke}
                strokeWidth={element.strokeWidth}
                lineCap={path.strokeLinecap}
                lineJoin={path.strokeLinejoin}
              />
            ))
          : null}
      </Group>
    </Group>
  );
}

export default ShapeElementNode;
