import { useEffect } from "react";

import { useEditorStore } from "../store/editor.store";

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();

  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    target.isContentEditable ||
    Boolean(target.closest("[contenteditable='true']"))
  );
}

export function useKeyboardShortcuts() {
  const selectedId = useEditorStore((state) => state.selectedId);
  const elements = useEditorStore((state) => state.elements);
  const deleteElement = useEditorStore((state) => state.deleteElement);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isUndoOrRedo =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z";
      const isRedoY =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y";

      if ((isUndoOrRedo || isRedoY) && !isEditableTarget(event.target)) {
        event.preventDefault();
        if (event.shiftKey || isRedoY) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (event.key !== "Backspace" && event.key !== "Delete") {
        return;
      }

      if (isEditableTarget(event.target)) {
        return;
      }

      event.preventDefault();

      if (!selectedId) {
        return;
      }

      const selectedElement = elements.find(
        (element) => element.id === selectedId,
      );

      if (
        selectedElement?.type === "text" ||
        selectedElement?.type === "shape" ||
        selectedElement?.type === "image"
      ) {
        deleteElement(selectedElement.id);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [deleteElement, elements, redo, selectedId, undo]);
}
