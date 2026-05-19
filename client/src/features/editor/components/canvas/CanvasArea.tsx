import { useEffect, useRef } from "react";

import { useEditorStore } from "../../store/editor.store";
import PosterStage from "./PosterStage";
import ZoomControl from "./ZoomControl";

function CanvasArea() {
  const scrollRef = useRef<HTMLElement | null>(null);
  const didRestoreScrollRef = useRef(false);
  const tool = useEditorStore((state) => state.tool);
  const pendingShapeAssetId = useEditorStore(
    (state) => state.pendingShapeAssetId,
  );
  const viewport = useEditorStore((state) => state.viewport);
  const zoom = useEditorStore((state) => state.ui.zoom);
  const elements = useEditorStore((state) => state.elements);
  const selectedId = useEditorStore((state) => state.selectedId);
  const setViewport = useEditorStore((state) => state.setViewport);
  const showShapeTip = tool === "shape" && Boolean(pendingShapeAssetId);
  const selectedElement =
    elements.find((element) => element.id === selectedId) ?? null;

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      const container = scrollRef.current;

      if (!container) {
        return;
      }

      if (viewport.scrollLeft > 0 || viewport.scrollTop > 0) {
        container.scrollLeft = viewport.scrollLeft;
        container.scrollTop = viewport.scrollTop;
        didRestoreScrollRef.current = true;
        return;
      }

      const stageShell = container.querySelector<HTMLElement>(
        "[data-poster-stage-shell='true']",
      );

      if (!stageShell || !selectedElement) {
        didRestoreScrollRef.current = true;
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const stageRect = stageShell.getBoundingClientRect();
      const targetCenterX =
        container.scrollLeft +
        stageRect.left -
        containerRect.left +
        (selectedElement.x + selectedElement.width / 2) * zoom;
      const targetCenterY =
        container.scrollTop +
        stageRect.top -
        containerRect.top +
        (selectedElement.y + selectedElement.height / 2) * zoom;

      container.scrollLeft = Math.max(
        0,
        targetCenterX - container.clientWidth / 2,
      );
      container.scrollTop = Math.max(
        0,
        targetCenterY - container.clientHeight / 2,
      );
      didRestoreScrollRef.current = true;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [selectedElement, viewport.scrollLeft, viewport.scrollTop, zoom]);

  return (
    <section
      ref={scrollRef}
      className="relative min-h-0 overflow-auto bg-[#eef2f7]"
      onScroll={(event) => {
        const target = event.currentTarget;
        setViewport({
          scrollLeft: target.scrollLeft,
          scrollTop: target.scrollTop,
        });
      }}
    >
      {tool === "text" ? (
        <div className="pointer-events-none absolute left-1/2 top-6 z-10 -translate-x-1/2 rounded-full bg-[#4b5563] px-8 py-2 text-[15px] font-medium text-white shadow-[0_8px_18px_rgba(15,23,42,0.18)]">
          在画布上单击即可添加文本
        </div>
      ) : null}
      {showShapeTip ? (
        <div className="pointer-events-none absolute left-1/2 top-6 z-10 -translate-x-1/2 rounded-full bg-[#4b5563] px-8 py-2 text-[15px] font-medium text-white shadow-[0_8px_18px_rgba(15,23,42,0.18)]">
          在画布上单击进行绘制
        </div>
      ) : null}

      <div className="flex min-h-full items-center justify-center px-16 py-14">
        <div
          data-poster-stage-shell="true"
          className="shadow-[0_4px_18px_rgba(15,23,42,0.10)]"
        >
          <PosterStage />
        </div>
      </div>

      <ZoomControl />
    </section>
  );
}

export default CanvasArea;
