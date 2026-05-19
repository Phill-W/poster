import { useEditorStore } from "../../store/editor.store";
import BackgroundColorControl from "./sections/BackgroundColorControl";
import BackgroundImageControl from "./sections/BackgroundImageControl";
import BackgroundModeTabs from "./sections/BackgroundModeTabs";
import CanvasSizeControl from "./sections/CanvasSizeControl";

function CanvasInspector() {
  const resetCanvasBackground = useEditorStore(
    (state) => state.resetCanvasBackground,
  );

  return (
    <div className="pb-8">
      <div className="border-b border-[#edf0f5] px-5 py-4">
        <h2 className="text-[25px] font-black tracking-[-0.03em]">画布</h2>
      </div>

      <section className="space-y-6 px-5 py-4">
        <CanvasSizeControl />

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[19px] font-bold">画布背景</h3>
            <button
              type="button"
              onClick={resetCanvasBackground}
              className="text-[13px] text-[#8a97a8] transition hover:text-[#1677ff]"
            >
              重置背景
            </button>
          </div>
          <BackgroundModeTabs />
        </div>

        <BackgroundColorControl />
        <BackgroundImageControl />
      </section>
    </div>
  );
}

export default CanvasInspector;
