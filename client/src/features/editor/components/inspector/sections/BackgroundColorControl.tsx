import { useState } from "react";

import paletteIcon from "../../../../../assets/iconfont/palette-svgrepo-com.svg";
import { ColorPickerPopover } from "../../../../../shared/components/ui";
import { normalizeHexColor } from "../../../../../shared/utils/color";
import { RECOMMENDED_COLORS } from "../../../constants/colors";
import { useEditorStore } from "../../../store/editor.store";

function BackgroundColorControl() {
  const backgroundColor = useEditorStore(
    (state) => state.canvas.backgroundColor,
  );
  const setCanvasBackgroundColor = useEditorStore(
    (state) => state.setCanvasBackgroundColor,
  );
  const [draftColor, setDraftColor] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const displayedColor = draftColor ?? backgroundColor;

  const updateColor = (nextColor: string) => {
    const normalizedColor = normalizeHexColor(nextColor);

    setDraftColor(nextColor);

    if (normalizedColor) {
      setCanvasBackgroundColor(normalizedColor);
    }
  };

  const applyColor = (nextColor: string) => {
    setDraftColor(null);
    setCanvasBackgroundColor(nextColor);
  };

  return (
    <div>
      <h3 className="mb-3 text-[18px] font-medium">当前背景色</h3>
      <div className="relative">
        <div className="flex h-11 items-center gap-3 rounded-[8px] border border-[#dfe4ec] px-3">
          <span
            className="h-6 w-14 rounded border border-dashed border-[#dfe4ec]"
            style={{ backgroundColor }}
          />
          <input
            value={displayedColor}
            onChange={(event) => updateColor(event.target.value)}
            onBlur={() => setDraftColor(null)}
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[#111827] outline-none"
            aria-label="当前背景色"
          />
          <button
            type="button"
            onClick={() => setIsPickerOpen((current) => !current)}
            className="flex h-8 w-8 items-center justify-center rounded-[7px] text-[#526681] transition hover:bg-[#eef6ff] hover:text-[#1677ff]"
            aria-label="打开颜色选择器"
          >
            <img
              aria-hidden="true"
              src={paletteIcon}
              alt=""
              className="h-5 w-5 opacity-75"
            />
          </button>
        </div>

        {isPickerOpen ? (
          <ColorPickerPopover
            value={backgroundColor}
            onChange={applyColor}
            onClose={() => setIsPickerOpen(false)}
          />
        ) : null}
      </div>

      <div className="mt-5">
        <h3 className="mb-3 text-[19px] font-bold">推荐颜色</h3>
        <div className="grid grid-cols-10 gap-2">
          {RECOMMENDED_COLORS.map((color) => {
            const active = color === backgroundColor;

            return (
              <button
                key={color}
                type="button"
                aria-label={`使用颜色 ${color}`}
                onClick={() => {
                  applyColor(color);
                }}
                className={`h-7 w-7 cursor-pointer select-none appearance-none rounded-[5px] border outline-none transition focus-visible:ring-2 focus-visible:ring-[#1677ff]/45 ${
                  active
                    ? "border-[#1677ff] ring-2 ring-[#1677ff]/30"
                    : "border-[#d8dee9] hover:scale-105"
                }`}
                style={{ backgroundColor: color }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default BackgroundColorControl;
