import { useEditorStore, type SmartGuide } from "../../store/editor.store";
import type { EditorElement } from "../../types";
import ElementRenderer from "./ElementRenderer";
import SelectionBox from "./SelectionBox";
import SmartGuides from "./SmartGuides";

type ElementLayerProps = {
  onEditText: (id: string) => void;
  editingTextId: string | null;
  onOpenContextMenu: (id: string, position: { x: number; y: number }) => void;
};

const SNAP_THRESHOLD = 5;

function getElementBounds(element: EditorElement, x = element.x, y = element.y) {
  return {
    left: x,
    centerX: x + element.width / 2,
    right: x + element.width,
    top: y,
    centerY: y + element.height / 2,
    bottom: y + element.height,
  };
}

function findSnap(
  movingPoints: Array<{ value: number }>,
  candidates: number[],
): { delta: number; guide: number } | null {
  let best: { delta: number; guide: number } | null = null;

  for (const point of movingPoints) {
    for (const candidate of candidates) {
      const delta = candidate - point.value;

      if (
        Math.abs(delta) <= SNAP_THRESHOLD &&
        (!best || Math.abs(delta) < Math.abs(best.delta))
      ) {
        best = {
          delta,
          guide: candidate,
        };
      }
    }
  }

  return best;
}

function snapElementPosition(
  element: EditorElement,
  nextX: number,
  nextY: number,
  elements: EditorElement[],
  canvas: { width: number; height: number },
) {
  const xCandidates = [0, canvas.width / 2, canvas.width];
  const yCandidates = [0, canvas.height / 2, canvas.height];

  elements
    .filter((current) => current.id !== element.id)
    .forEach((current) => {
      const bounds = getElementBounds(current);
      xCandidates.push(bounds.left, bounds.centerX, bounds.right);
      yCandidates.push(bounds.top, bounds.centerY, bounds.bottom);
    });

  const bounds = getElementBounds(element, nextX, nextY);
  const xSnap = findSnap(
    [
      { value: bounds.left },
      { value: bounds.centerX },
      { value: bounds.right },
    ],
    xCandidates,
  );
  const ySnap = findSnap(
    [
      { value: bounds.top },
      { value: bounds.centerY },
      { value: bounds.bottom },
    ],
    yCandidates,
  );
  const guides: SmartGuide[] = [];

  if (xSnap) {
    nextX += xSnap.delta;
    guides.push({
      orientation: "vertical",
      position: xSnap.guide,
    });
  }

  if (ySnap) {
    nextY += ySnap.delta;
    guides.push({
      orientation: "horizontal",
      position: ySnap.guide,
    });
  }

  return {
    x: Math.round(nextX),
    y: Math.round(nextY),
    guides,
  };
}

function ElementLayer({
  onEditText,
  editingTextId,
  onOpenContextMenu,
}: ElementLayerProps) {
  const elements = useEditorStore((state) => state.elements);
  const canvas = useEditorStore((state) => state.canvas);
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectElement = useEditorStore((state) => state.selectElement);
  const beginInteraction = useEditorStore((state) => state.beginInteraction);
  const endInteraction = useEditorStore((state) => state.endInteraction);
  const setSmartGuides = useEditorStore((state) => state.setSmartGuides);
  const updateElementPosition = useEditorStore(
    (state) => state.updateElementPosition,
  );
  const updateElementTransform = useEditorStore(
    (state) => state.updateElementTransform,
  );
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null;
  const isEditingSelectedText = selectedElement?.id === editingTextId;
  const moveElement = (id: string, x: number, y: number) => {
    const element = elements.find((current) => current.id === id);

    if (!element) {
      return;
    }

    const snapped = snapElementPosition(element, x, y, elements, canvas);
    setSmartGuides(snapped.guides);
    updateElementPosition(id, snapped.x, snapped.y);
  };

  return (
    <>
      {[...elements]
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((element) => (
          <ElementRenderer
            key={element.id}
            element={element}
            onSelect={selectElement}
            onMove={moveElement}
            onMoveStart={beginInteraction}
            onMoveEnd={endInteraction}
            onContextMenu={onOpenContextMenu}
            onEditText={onEditText}
            editingTextId={editingTextId}
          />
        ))}
      <SmartGuides />
      {selectedElement && !isEditingSelectedText ? (
        <SelectionBox
          element={selectedElement}
          onTransform={(patch) => updateElementTransform(selectedElement.id, patch)}
          onTransformStart={beginInteraction}
          onTransformEnd={endInteraction}
        />
      ) : null}
    </>
  );
}

export default ElementLayer;
