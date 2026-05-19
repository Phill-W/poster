import { useEditorStore } from "../../store/editor.store";

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;

function parseZoomPercent(value: string) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return null;
  }

  return parsedValue / 100;
}

function ZoomControl() {
  const zoom = useEditorStore((state) => state.ui.zoom);
  const setZoom = useEditorStore((state) => state.setZoom);
  const zoomIn = useEditorStore((state) => state.zoomIn);
  const zoomOut = useEditorStore((state) => state.zoomOut);
  const zoomPercent = Math.round(zoom * 100);

  const commitZoom = (input: HTMLInputElement) => {
    const nextZoom = parseZoomPercent(input.value);

    if (nextZoom === null) {
      input.value = String(zoomPercent);
      return;
    }

    setZoom(nextZoom);
  };

  return (
    <div className="absolute bottom-4 right-5 flex h-12 items-center gap-3 rounded-[8px] bg-white px-4 text-[15px] font-medium text-[#8a97a8] shadow-[0_6px_20px_rgba(15,23,42,0.12)]">
      <button
        type="button"
        onClick={zoomOut}
        disabled={zoom <= MIN_ZOOM}
        className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#666666] transition hover:bg-[#f1f5f9] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:text-[#cbd5e1]"
        aria-label="缩小画布"
      >
        <i aria-hidden="true" className="iconfont icon-minus !text-[18px]" />
      </button>

      <label className="flex h-8 w-[76px] items-center justify-center rounded-[6px] bg-[#f8fafc] px-2">
        <input
          key={zoomPercent}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          defaultValue={zoomPercent}
          onBlur={(event) => {
            commitZoom(event.currentTarget);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commitZoom(event.currentTarget);
              event.currentTarget.blur();
            }

            if (event.key === "Escape") {
              event.currentTarget.value = String(zoomPercent);
              event.currentTarget.blur();
            }
          }}
          className="w-[34px] min-w-0 bg-transparent text-center text-[15px] font-medium text-[#8a97a8] outline-none"
          aria-label="画布缩放百分比"
        />
        <span className="ml-1 text-[#8a97a8]">%</span>
      </label>

      <button
        type="button"
        onClick={zoomIn}
        disabled={zoom >= MAX_ZOOM}
        className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#666666] transition hover:bg-[#f1f5f9] hover:text-[#1677ff] disabled:cursor-not-allowed disabled:text-[#cbd5e1]"
        aria-label="放大画布"
      >
        <i aria-hidden="true" className="iconfont icon-plus !text-[18px]" />
      </button>
    </div>
  );
}

export default ZoomControl;
