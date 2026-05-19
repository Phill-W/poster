import type { BackgroundMode } from "../../../types";
import { useEditorStore } from "../../../store/editor.store";

const modeOptions: Array<{
  label: string;
  value: BackgroundMode;
}> = [
  { label: "纯色", value: "color" },
  { label: "贴图", value: "image" },
];

function BackgroundModeTabs() {
  const backgroundMode = useEditorStore((state) => state.canvas.backgroundMode);
  const setBackgroundMode = useEditorStore((state) => state.setBackgroundMode);

  return (
    <div className="grid h-11 grid-cols-2 rounded-[8px] bg-[#f1f3f6] p-1">
      {modeOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setBackgroundMode(option.value)}
          className={`rounded-[7px] text-[18px] font-semibold transition ${
            backgroundMode === option.value
              ? "bg-white text-[#111827] shadow-sm"
              : "text-[#526681] hover:text-[#1677ff]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default BackgroundModeTabs;
