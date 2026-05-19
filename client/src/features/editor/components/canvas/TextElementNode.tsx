import { Text } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";

import type { TextElement } from "../../types";
import { getTextElementHeight } from "../../utils/textMetrics";

type TextElementNodeProps = {
  element: TextElement;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveStart: () => void;
  onMoveEnd: () => void;
  onContextMenu: (id: string, position: { x: number; y: number }) => void;
  onEdit: (id: string) => void;
  isEditing?: boolean;
};

function TextElementNode({
  element,
  onSelect,
  onMove,
  onMoveStart,
  onMoveEnd,
  onContextMenu,
  onEdit,
  isEditing = false,
}: TextElementNodeProps) {
  const textHeight = getTextElementHeight(element);
  const centerX = element.x + element.width / 2;
  const centerY = element.y + textHeight / 2;
  const setStageCursor = (
    event: KonvaEventObject<MouseEvent | DragEvent>,
    cursor: string,
  ) => {
    const container = event.target.getStage()?.container();

    if (container) {
      container.style.cursor = cursor;
      container.querySelector("canvas")?.style.setProperty("cursor", cursor);
    }
  };

  return (
    <Text
      visible={!isEditing}
      x={centerX}
      y={centerY}
      offsetX={element.width / 2}
      offsetY={textHeight / 2}
      width={element.width}
      height={textHeight}
      text={element.text}
      fontSize={element.fontSize}
      fontFamily={element.fontFamily}
      fontStyle={`${element.fontStyle} ${element.fontWeight}`.trim()}
      textDecoration={element.textDecoration}
      fill={element.fill}
      align={element.align}
      opacity={element.opacity}
      rotation={element.rotation}
      lineHeight={element.lineHeight}
      letterSpacing={element.letterSpacing}
      shadowEnabled={element.shadowEnabled}
      shadowColor={element.shadowColor}
      shadowBlur={element.shadowBlur}
      shadowOffsetX={element.shadowOffsetX}
      shadowOffsetY={element.shadowOffsetY}
      draggable
      onMouseEnter={(event) => {
        if (!isEditing) {
          setStageCursor(event, "move");
        }
      }}
      onMouseLeave={(event) => {
        setStageCursor(event, "");
      }}
      onMouseDown={(event) => {
        event.cancelBubble = true;
        onSelect(element.id);
      }}
      onContextMenu={(event) => {
        event.evt.preventDefault();
        event.cancelBubble = true;
        onSelect(element.id);
        onContextMenu(element.id, {
          x: event.evt.clientX,
          y: event.evt.clientY,
        });
      }}
      onDblClick={(event) => {
        event.cancelBubble = true;
        onSelect(element.id);
        onEdit(element.id);
      }}
      onDblTap={(event) => {
        event.cancelBubble = true;
        onSelect(element.id);
        onEdit(element.id);
      }}
      onDragStart={() => {
        onMoveStart();
      }}
      onDragMove={(event) => {
        setStageCursor(event, "move");
        onMove(
          element.id,
          event.target.x() - element.width / 2,
          event.target.y() - textHeight / 2,
        );
      }}
      onDragEnd={(event) => {
        setStageCursor(event, "move");
        onMove(
          element.id,
          event.target.x() - element.width / 2,
          event.target.y() - textHeight / 2,
        );
        onMoveEnd();
      }}
    />
  );
}

export default TextElementNode;
