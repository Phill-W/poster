import { useEditorStore } from "../../store/editor.store";

function TextMaterialPanel() {
  const tool = useEditorStore((state) => state.tool);
  const setTool = useEditorStore((state) => state.setTool);
  const isTextTool = tool === "text";

  return (
    <section className="bg-white px-5 py-5">
      <button
        type="button"
        onClick={() => setTool(isTextTool ? "select" : "text")}
        className={`h-11 w-full rounded-[8px] border text-[17px] font-medium transition ${
          isTextTool
            ? "border-[#4096ff] bg-[#4096ff] text-white shadow-[0_8px_18px_rgba(64,150,255,0.24)]"
            : "border-[#d8dde6] bg-white text-[#111827] hover:border-[#4096ff] hover:text-[#1677ff]"
        }`}
      >
        {isTextTool ? "取消绘制" : "添加文本"}
      </button>

      {isTextTool ? (
        <div className="mt-3 rounded-[6px] border border-dashed border-[#9dccff] bg-[#f3f8ff] px-4 py-3 text-center text-[14px] font-medium text-[#1677ff]">
          在画布上单击即可添加文本
        </div>
      ) : null}
    </section>
  );
}

export default TextMaterialPanel;
