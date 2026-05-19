import type { EditorElement } from "../../types";
import ImageElementNode from "./ImageElementNode";
import ShapeElementNode from "./ShapeElementNode";
import TextElementNode from "./TextElementNode";

type ElementRendererProps = {
  element: EditorElement;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onMoveStart: () => void;
  onMoveEnd: () => void;
  onContextMenu: (id: string, position: { x: number; y: number }) => void;
  onEditText: (id: string) => void;
  editingTextId: string | null;
};

function ElementRenderer({
  element,
  onSelect,
  onMove,
  onMoveStart,
  onMoveEnd,
  onContextMenu,
  onEditText,
  editingTextId,
}: ElementRendererProps) {
  if (element.type === "text") {
    return (
      <TextElementNode
        element={element}
        onSelect={onSelect}
        onMove={onMove}
        onMoveStart={onMoveStart}
        onMoveEnd={onMoveEnd}
        onContextMenu={onContextMenu}
        onEdit={onEditText}
        isEditing={editingTextId === element.id}
      />
    );
  }

  if (element.type === "shape") {
    return (
      <ShapeElementNode
        element={element}
        onSelect={onSelect}
        onMove={onMove}
        onMoveStart={onMoveStart}
        onMoveEnd={onMoveEnd}
        onContextMenu={onContextMenu}
      />
    );
  }

  return (
    <ImageElementNode
      element={element}
      onSelect={onSelect}
      onMove={onMove}
      onMoveStart={onMoveStart}
      onMoveEnd={onMoveEnd}
      onContextMenu={onContextMenu}
    />
  );
}

export default ElementRenderer;
