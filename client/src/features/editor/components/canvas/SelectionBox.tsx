import { useRef } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import { Circle, Group, Rect, Text } from "react-konva";

import type { EditorElement } from "../../types";
import { getTextElementHeight } from "../../utils/textMetrics";

type TransformPatch = Partial<{
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  autoHeight: boolean;
}>;

type SelectionBoxProps = {
  element: EditorElement;
  onTransform: (patch: TransformPatch) => void;
  onTransformStart: () => void;
  onTransformEnd: () => void;
};

type Point = {
  x: number;
  y: number;
};

type ResizeHandle =
  | "top-left"
  | "top"
  | "top-right"
  | "left"
  | "right"
  | "bottom-left"
  | "bottom"
  | "bottom-right";

type ResizeSnapshot = {
  handle: ResizeHandle;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  minWidth: number;
  minHeight: number;
  fixedWorldPoint: Point;
};

const MIN_TEXT_WIDTH = 48;
const MIN_ELEMENT_SIZE = 24;
const HANDLE_STROKE = "#cbd5e1";
const HANDLE_FILL = "#ffffff";

function degreesToRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function normalizeDegrees(degrees: number) {
  return ((degrees % 180) + 180) % 180;
}

function rotatePoint(point: Point, rotation: number) {
  const radians = degreesToRadians(rotation);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    x: point.x * cos - point.y * sin,
    y: point.x * sin + point.y * cos,
  };
}

function getCenter(box: Pick<ResizeSnapshot, "x" | "y" | "width" | "height">) {
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  };
}

function localToWorld(
  box: Pick<ResizeSnapshot, "x" | "y" | "width" | "height" | "rotation">,
  point: Point,
) {
  const center = getCenter(box);
  const rotated = rotatePoint(
    {
      x: point.x - box.width / 2,
      y: point.y - box.height / 2,
    },
    box.rotation,
  );

  return {
    x: center.x + rotated.x,
    y: center.y + rotated.y,
  };
}

function worldToLocal(snapshot: ResizeSnapshot, point: Point) {
  const center = getCenter(snapshot);
  const rotated = rotatePoint(
    {
      x: point.x - center.x,
      y: point.y - center.y,
    },
    -snapshot.rotation,
  );

  return {
    x: rotated.x + snapshot.width / 2,
    y: rotated.y + snapshot.height / 2,
  };
}

function getLogicalPointer(event: KonvaEventObject<DragEvent>) {
  const stage = event.target.getStage();
  const pointer = stage?.getPointerPosition();

  if (!stage || !pointer) {
    return null;
  }

  return {
    x: pointer.x / stage.scaleX(),
    y: pointer.y / stage.scaleY(),
  };
}

function getFixedLocalPoint(handle: ResizeHandle, width: number, height: number) {
  switch (handle) {
    case "top-left":
      return { x: width, y: height };
    case "top":
      return { x: width / 2, y: height };
    case "top-right":
      return { x: 0, y: height };
    case "left":
      return { x: width, y: height / 2 };
    case "right":
      return { x: 0, y: height / 2 };
    case "bottom-left":
      return { x: width, y: 0 };
    case "bottom":
      return { x: width / 2, y: 0 };
    case "bottom-right":
      return { x: 0, y: 0 };
  }
}

function getHandlePosition(handle: ResizeHandle, width: number, height: number) {
  switch (handle) {
    case "top-left":
      return { x: -width / 2 - 4, y: -height / 2 - 4 };
    case "top":
      return { x: -10, y: -height / 2 - 9 };
    case "top-right":
      return { x: width / 2 + 4, y: -height / 2 - 4 };
    case "left":
      return { x: -width / 2 - 9, y: -10 };
    case "right":
      return { x: width / 2 + 1, y: -10 };
    case "bottom-left":
      return { x: -width / 2 - 4, y: height / 2 + 4 };
    case "bottom":
      return { x: -10, y: height / 2 + 1 };
    case "bottom-right":
      return { x: width / 2 + 4, y: height / 2 + 4 };
  }
}

function topLeftFromFixedPoint(
  fixedWorldPoint: Point,
  rotation: number,
  width: number,
  height: number,
  fixedLocalPoint: Point,
) {
  const rotated = rotatePoint(
    {
      x: fixedLocalPoint.x - width / 2,
      y: fixedLocalPoint.y - height / 2,
    },
    rotation,
  );

  return {
    x: fixedWorldPoint.x - width / 2 - rotated.x,
    y: fixedWorldPoint.y - height / 2 - rotated.y,
  };
}

function resizeFromHandle(snapshot: ResizeSnapshot, pointer: Point) {
  const localPointer = worldToLocal(snapshot, pointer);
  const changesLeft = snapshot.handle.includes("left");
  const changesRight = snapshot.handle.includes("right");
  const changesTop = snapshot.handle.includes("top");
  const changesBottom = snapshot.handle.includes("bottom");

  const left = changesLeft
    ? Math.min(localPointer.x, snapshot.width - snapshot.minWidth)
    : 0;
  const right = changesRight
    ? Math.max(localPointer.x, snapshot.minWidth)
    : snapshot.width;
  const top = changesTop
    ? Math.min(localPointer.y, snapshot.height - snapshot.minHeight)
    : 0;
  const bottom = changesBottom
    ? Math.max(localPointer.y, snapshot.minHeight)
    : snapshot.height;

  const width = Math.max(snapshot.minWidth, right - left);
  const height = Math.max(snapshot.minHeight, bottom - top);
  const fixedLocalPoint = getFixedLocalPoint(snapshot.handle, width, height);
  const topLeft = topLeftFromFixedPoint(
    snapshot.fixedWorldPoint,
    snapshot.rotation,
    width,
    height,
    fixedLocalPoint,
  );

  return {
    x: Math.round(topLeft.x),
    y: Math.round(topLeft.y),
    width: Math.round(width),
    height: Math.round(height),
  };
}

function getResizeCursor(handle: ResizeHandle, rotation: number) {
  const baseAngle = (() => {
    switch (handle) {
      case "left":
      case "right":
        return 0;
      case "top":
      case "bottom":
        return 90;
      case "top-right":
      case "bottom-left":
        return 45;
      case "top-left":
      case "bottom-right":
        return 135;
    }
  })();
  const angle = normalizeDegrees(baseAngle + rotation);

  if (angle < 22.5 || angle >= 157.5) {
    return "ew-resize";
  }

  if (angle < 67.5) {
    return "nesw-resize";
  }

  if (angle < 112.5) {
    return "ns-resize";
  }

  return "nwse-resize";
}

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

function isSamePatch(
  element: EditorElement,
  height: number,
  patch: Required<Pick<TransformPatch, "x" | "y" | "width" | "height">>,
) {
  return (
    element.x === patch.x &&
    element.y === patch.y &&
    element.width === patch.width &&
    height === patch.height
  );
}

function SelectionBox({
  element,
  onTransform,
  onTransformStart,
  onTransformEnd,
}: SelectionBoxProps) {
  const resizeSnapshotRef = useRef<ResizeSnapshot | null>(null);
  const boxHeight =
    element.type === "text" ? getTextElementHeight(element) : element.height;
  const minWidth = element.type === "text" ? MIN_TEXT_WIDTH : MIN_ELEMENT_SIZE;
  const minHeight = MIN_ELEMENT_SIZE;

  const resetHandle = (
    event: KonvaEventObject<DragEvent>,
    handle: ResizeHandle,
  ) => {
    event.target.position(getHandlePosition(handle, element.width, boxHeight));
  };

  const startResize =
    (handle: ResizeHandle) => (event: KonvaEventObject<DragEvent>) => {
      event.cancelBubble = true;
      const snapshot = {
        handle,
        x: element.x,
        y: element.y,
        width: element.width,
        height: boxHeight,
        rotation: element.rotation,
        minWidth,
        minHeight,
      };

      resizeSnapshotRef.current = {
        ...snapshot,
        fixedWorldPoint: localToWorld(
          snapshot,
          getFixedLocalPoint(handle, snapshot.width, snapshot.height),
        ),
      };
      onTransformStart();
      setStageCursor(event, getResizeCursor(handle, element.rotation));
      resetHandle(event, handle);
    };

  const resize =
    (handle: ResizeHandle, isEnd = false) =>
    (event: KonvaEventObject<DragEvent>) => {
      event.cancelBubble = true;
      const snapshot = resizeSnapshotRef.current;
      const pointer = getLogicalPointer(event);

      if (!snapshot || !pointer) {
        return;
      }

      const nextTransform = resizeFromHandle(snapshot, pointer);

      if (!isSamePatch(element, boxHeight, nextTransform)) {
        onTransform({
          ...nextTransform,
          autoHeight:
            element.type === "text" && nextTransform.height !== boxHeight
              ? false
              : undefined,
        });
      }

      resetHandle(event, handle);

      if (isEnd) {
        resizeSnapshotRef.current = null;
        onTransformEnd();
      }
    };

  const resetRotateHandle = (event: KonvaEventObject<DragEvent>) => {
    event.target.position({ x: 0, y: boxHeight / 2 + 34 });
  };

  const rotateElement = (event: KonvaEventObject<DragEvent>) => {
    event.cancelBubble = true;
    const pointer = getLogicalPointer(event);

    if (!pointer) {
      return;
    }

    const centerX = element.x + element.width / 2;
    const centerY = element.y + boxHeight / 2;
    const angle =
      (Math.atan2(pointer.y - centerY, pointer.x - centerX) * 180) / Math.PI -
      90;

    onTransform({
      rotation: Math.round(angle),
    });
    resetRotateHandle(event);
  };

  const renderCircleHandle = (handle: ResizeHandle) => (
    <Circle
      key={handle}
      {...getHandlePosition(handle, element.width, boxHeight)}
      radius={7}
      fill={HANDLE_FILL}
      stroke={HANDLE_STROKE}
      draggable
      onDragStart={startResize(handle)}
      onDragMove={resize(handle)}
      onDragEnd={resize(handle, true)}
      onMouseEnter={(event) => {
        setStageCursor(event, getResizeCursor(handle, element.rotation));
      }}
      onMouseLeave={(event) => {
        setStageCursor(event, "");
      }}
      onMouseDown={(event) => {
        event.cancelBubble = true;
      }}
    />
  );

  const renderSideHandle = (handle: ResizeHandle, isVertical: boolean) => (
    <Rect
      key={handle}
      {...getHandlePosition(handle, element.width, boxHeight)}
      width={isVertical ? 8 : 20}
      height={isVertical ? 20 : 8}
      cornerRadius={4}
      fill={HANDLE_FILL}
      stroke={HANDLE_STROKE}
      shadowColor="#0f172a"
      shadowBlur={4}
      shadowOpacity={0.16}
      draggable
      onDragStart={startResize(handle)}
      onDragMove={resize(handle)}
      onDragEnd={resize(handle, true)}
      onMouseEnter={(event) => {
        setStageCursor(event, getResizeCursor(handle, element.rotation));
      }}
      onMouseLeave={(event) => {
        setStageCursor(event, "");
      }}
      onMouseDown={(event) => {
        event.cancelBubble = true;
      }}
    />
  );

  return (
    <Group
      x={element.x + element.width / 2}
      y={element.y + boxHeight / 2}
      rotation={element.rotation}
    >
      <Rect
        x={-element.width / 2 - 4}
        y={-boxHeight / 2 - 4}
        width={element.width + 8}
        height={boxHeight + 8}
        stroke="#1677ff"
        strokeWidth={2}
        dash={[5, 4]}
        listening={false}
      />
      {renderCircleHandle("top-left")}
      {renderSideHandle("top", false)}
      {renderCircleHandle("top-right")}
      {renderSideHandle("left", true)}
      {renderSideHandle("right", true)}
      {renderCircleHandle("bottom-left")}
      {renderSideHandle("bottom", false)}
      {renderCircleHandle("bottom-right")}
      <Group
        x={0}
        y={boxHeight / 2 + 34}
        draggable
        onDragStart={() => {
          onTransformStart();
        }}
        onDragMove={rotateElement}
        onDragEnd={(event) => {
          rotateElement(event);
          onTransformEnd();
        }}
        onMouseEnter={(event) => {
          setStageCursor(event, "grab");
        }}
        onMouseLeave={(event) => {
          setStageCursor(event, "");
        }}
        onMouseDown={(event) => {
          event.cancelBubble = true;
          setStageCursor(event, "grabbing");
        }}
      >
        <Circle
          radius={14}
          fill="#ffffff"
          stroke="#d8dee9"
          shadowColor="#0f172a"
          shadowBlur={8}
          shadowOpacity={0.14}
        />
        <Text
          x={-8}
          y={-9}
          text={String.fromCharCode(0xe836)}
          fontFamily="iconfont"
          fontSize={16}
          fill="#111827"
          listening={false}
        />
      </Group>
    </Group>
  );
}

export default SelectionBox;
