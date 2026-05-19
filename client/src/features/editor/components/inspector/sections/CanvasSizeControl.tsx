import { useState } from "react";

import { NumberInput } from "../../../../../shared/components/ui";
import { useEditorStore } from "../../../store/editor.store";

const MIN_CANVAS_SIZE = 100;
const MAX_CANVAS_SIZE = 3000;
const CANVAS_SIZE_STEP = 10;

function ReadonlySizeBox({
  value,
  unitLabel,
}: {
  value: number;
  unitLabel: string;
}) {
  return (
    <div className="flex h-9 items-center justify-between rounded-[7px] bg-[#f1f3f6] px-3 text-[15px] font-semibold text-[#111827]">
      <span>{value}</span>
      <span className="text-xs text-[#8a97a8]">{unitLabel}</span>
    </div>
  );
}

function CanvasSizeControl() {
  const canvas = useEditorStore((state) => state.canvas);
  const isAspectRatioLocked = useEditorStore(
    (state) => state.ui.isAspectRatioLocked,
  );
  const setCanvasWidth = useEditorStore((state) => state.setCanvasWidth);
  const setCanvasHeight = useEditorStore((state) => state.setCanvasHeight);
  const toggleAspectRatioLock = useEditorStore(
    (state) => state.toggleAspectRatioLock,
  );
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[19px] font-bold">画布尺寸</h3>
        <button
          type="button"
          onClick={() => setIsEditing((current) => !current)}
          className="text-[13px] text-[#8a97a8] transition hover:text-[#1677ff]"
        >
          {isEditing ? "关闭调整" : "调整尺寸"}
        </button>
      </div>

      {isEditing ? (
        <div className="grid w-full grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] items-center gap-2">
          <NumberInput
            value={canvas.width}
            min={MIN_CANVAS_SIZE}
            max={MAX_CANVAS_SIZE}
            step={CANVAS_SIZE_STEP}
            disabled={isAspectRatioLocked}
            unitLabel="宽"
            ariaLabel="画布宽度"
            onChange={setCanvasWidth}
          />
          <button
            type="button"
            onClick={toggleAspectRatioLock}
            className={`flex h-9 items-center justify-center rounded-[7px] transition ${
              isAspectRatioLocked
                ? "bg-[#1677ff] text-white shadow-[0_8px_18px_rgba(22,119,255,0.22)] hover:bg-[#0f68e8]"
                : "bg-[#eef2f7] text-[#526681] hover:bg-[#e4eaf2] hover:text-[#1677ff]"
            }`}
            aria-label={
              isAspectRatioLocked ? "解锁画布宽高比例" : "锁定画布宽高比例"
            }
            title={isAspectRatioLocked ? "解锁画布宽高比例" : "锁定画布宽高比例"}
          >
            <i
              aria-hidden="true"
              className={`iconfont ${
                isAspectRatioLocked
                  ? "icon-lock-keyhole"
                  : "icon-lock-keyhole-open"
              } !text-[19px] leading-none`}
            />
          </button>
          <NumberInput
            value={canvas.height}
            min={MIN_CANVAS_SIZE}
            max={MAX_CANVAS_SIZE}
            step={CANVAS_SIZE_STEP}
            unitLabel="高"
            ariaLabel="画布高度"
            onChange={setCanvasHeight}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 items-center gap-2">
          <ReadonlySizeBox value={canvas.width} unitLabel="宽" />
          <ReadonlySizeBox value={canvas.height} unitLabel="高" />
        </div>
      )}

      {isEditing ? (
        <p className="mt-2 text-[12px] text-[#8a97a8]">
          尺寸范围 {MIN_CANVAS_SIZE}-{MAX_CANVAS_SIZE}px，离开输入框后生效
        </p>
      ) : null}
    </div>
  );
}

export default CanvasSizeControl;
