import { useCallback } from "react";

import { exportCanvasToPng } from "../services/canvasExport.service";
import { useEditorStore } from "../store/editor.store";

export function useCanvasExport() {
  const clearSelection = useEditorStore((state) => state.clearSelection);

  return useCallback(async () => {
    clearSelection();

    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });

    await exportCanvasToPng();
  }, [clearSelection]);
}
