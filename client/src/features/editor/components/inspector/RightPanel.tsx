import { useEditorStore } from "../../store/editor.store";
import CanvasInspector from "./CanvasInspector";
import ImageInspector from "./ImageInspector";
import ShapeInspector from "./ShapeInspector";
import TextInspector from "./TextInspector";

function RightPanel() {
  const elements = useEditorStore((state) => state.elements);
  const selectedId = useEditorStore((state) => state.selectedId);
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null;

  return (
    <aside className="min-h-0 overflow-y-auto border-l border-[#e5e7eb] bg-white">
      {!selectedElement ? <CanvasInspector /> : null}
      {selectedElement?.type === "text" ? (
        <TextInspector element={selectedElement} />
      ) : null}
      {selectedElement?.type === "shape" ? (
        <ShapeInspector element={selectedElement} />
      ) : null}
      {selectedElement?.type === "image" ? (
        <ImageInspector element={selectedElement} />
      ) : null}
    </aside>
  );
}

export default RightPanel;
