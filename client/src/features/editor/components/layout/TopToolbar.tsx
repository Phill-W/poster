import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { clearAuthToken } from "../../../../api/authToken";
import { useCanvasExport } from "../../hooks/useCanvasExport";
import { clearLocalEditorDraft } from "../../services/editorDraftCache.service";
import { useEditorStore } from "../../store/editor.store";

function TopToolbar() {
  const navigate = useNavigate();
  const exportCanvas = useCanvasExport();
  const [isExporting, setIsExporting] = useState(false);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const canUndo = useEditorStore((state) => state.history.past.length > 0);
  const canRedo = useEditorStore((state) => state.history.future.length > 0);
  const resetEditorSession = useEditorStore((state) => state.resetEditorSession);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await exportCanvas();
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    resetEditorSession();
    clearLocalEditorDraft();
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#e5e7eb] bg-white px-5 shadow-[0_1px_8px_rgba(15,23,42,0.05)]">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#e32013] text-xl font-black italic text-white">
            Z
          </div>
          <h1 className="text-[26px] font-black tracking-[-0.04em] text-[#111827]">
            在线海报设计
          </h1>
        </div>
        <div className="h-8 w-px bg-[#e5e7eb]" />
        <div className="flex items-center gap-4 text-[26px]">
          <button
            type="button"
            onClick={undo}
            className={`transition ${
              canUndo
                ? "text-[#526681] hover:text-[#1677ff]"
                : "text-[#cbd5e1]"
            }`}
            aria-label="撤销"
            disabled={!canUndo}
          >
            <i
              aria-hidden="true"
              className="iconfont icon-rotate-ccw !text-[26px] leading-none"
            />
          </button>
          <button
            type="button"
            onClick={redo}
            className={`transition ${
              canRedo
                ? "text-[#526681] hover:text-[#1677ff]"
                : "text-[#cbd5e1]"
            }`}
            aria-label="重做"
            disabled={!canRedo}
          >
            <i
              aria-hidden="true"
              className="iconfont icon-rotate-cw !text-[26px] leading-none"
            />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleLogout}
          className="h-11 rounded-[8px] border border-[#d9dee7] bg-white px-6 text-[16px] font-medium text-[#1f2937] shadow-sm transition hover:border-[#1677ff] hover:text-[#1677ff]"
        >
          退出登录
        </button>
        <button
          type="button"
          disabled={isExporting}
          onClick={() => void handleExport()}
          className="inline-flex h-11 min-w-[112px] items-center justify-center rounded-[8px] bg-[#1677ff] px-6 text-[17px] font-bold leading-none text-white shadow-[0_8px_18px_rgba(22,119,255,0.28)] transition hover:bg-[#0f68e8] disabled:cursor-not-allowed disabled:bg-[#9dccff]"
        >
          <span className="leading-none">
            {isExporting ? "导出中..." : "下载"}
          </span>
        </button>
      </div>
    </header>
  );
}

export default TopToolbar;
