import CanvasArea from "../canvas/CanvasArea";
import LeftMaterialPanel from "../materials/LeftMaterialPanel";
import RightPanel from "../inspector/RightPanel";
import { useEditorDraftAutosave } from "../../hooks/useEditorDraftAutosave";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import TopToolbar from "./TopToolbar";

function EditorShell() {
  useKeyboardShortcuts();
  useEditorDraftAutosave();

  return (
    <main className="editor-shell flex h-screen min-w-[1200px] flex-col overflow-hidden bg-[#eef2f7] text-[#111827]">
      <TopToolbar />
      <div className="grid min-h-0 flex-1 grid-cols-[422px_minmax(620px,1fr)_360px]">
        <LeftMaterialPanel />
        <CanvasArea />
        <RightPanel />
      </div>
    </main>
  );
}

export default EditorShell;
