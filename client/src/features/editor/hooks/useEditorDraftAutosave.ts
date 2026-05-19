import { useEffect, useRef } from "react";

import { saveEditorDraftApi } from "../../../api/draft.api";
import { useEditorStore } from "../store/editor.store";
import { writeLocalEditorDraft } from "../services/editorDraftCache.service";

const AUTOSAVE_DELAY_MS = 1000;

export function useEditorDraftAutosave() {
  const serializeDraft = useEditorStore((state) => state.serializeDraft);
  const canvas = useEditorStore((state) => state.canvas);
  const elements = useEditorStore((state) => state.elements);
  const selectedId = useEditorStore((state) => state.selectedId);
  const ui = useEditorStore((state) => state.ui);
  const viewport = useEditorStore((state) => state.viewport);
  const activeMaterialTab = useEditorStore((state) => state.activeMaterialTab);
  const activeShapeCategory = useEditorStore((state) => state.activeShapeCategory);
  const imagePanel = useEditorStore((state) => state.imagePanel);
  const latestDraftRef = useRef(serializeDraft());
  const saveTimerRef = useRef<number | null>(null);
  const savePromiseRef = useRef<Promise<unknown> | null>(null);

  useEffect(() => {
    latestDraftRef.current = serializeDraft();
    writeLocalEditorDraft(latestDraftRef.current);

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      const draft = latestDraftRef.current;
      savePromiseRef.current = saveEditorDraftApi(draft).catch(() => null);
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [
    activeMaterialTab,
    activeShapeCategory,
    canvas,
    elements,
    imagePanel.advancedOpen,
    imagePanel.aiModel,
    imagePanel.aiPrompt,
    imagePanel.aiRatio,
    imagePanel.aiStyle,
    imagePanel.mode,
    imagePanel.negativePrompt,
    selectedId,
    serializeDraft,
    ui,
    viewport,
  ]);

  useEffect(() => {
    const flushDraft = () => {
      latestDraftRef.current = serializeDraft();
      writeLocalEditorDraft(latestDraftRef.current);
      savePromiseRef.current = saveEditorDraftApi(latestDraftRef.current).catch(
        () => null,
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushDraft();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", flushDraft);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", flushDraft);
      void savePromiseRef.current;
    };
  }, [serializeDraft]);
}
