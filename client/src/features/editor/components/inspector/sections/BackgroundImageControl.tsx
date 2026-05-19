import { useRef, useState } from "react";

import { useEditorStore } from "../../../store/editor.store";
import { readFileAsDataURL } from "../../../utils/file";

function BackgroundImageControl() {
  const backgroundMode = useEditorStore((state) => state.canvas.backgroundMode);
  const backgroundImage = useEditorStore(
    (state) => state.canvas.backgroundImage,
  );
  const setCanvasBackgroundImage = useEditorStore(
    (state) => state.setCanvasBackgroundImage,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  if (backgroundMode !== "image") {
    return null;
  }

  const handleFileChange = async (file: File | undefined) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrorMessage("请选择图片文件");
      return;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      setCanvasBackgroundImage(dataUrl);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "图片读取失败");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div>
      <h3 className="mb-3 text-[18px] font-medium">背景贴图</h3>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFileChange(event.target.files?.[0])}
      />
      <div className="space-y-3">
        {backgroundImage ? (
          <div className="overflow-hidden rounded-[8px] border border-[#dfe4ec] bg-[#f8fafc]">
            <img
              src={backgroundImage}
              alt="当前背景贴图"
              className="h-28 w-full object-cover"
            />
          </div>
        ) : (
          <div className="rounded-[8px] border border-dashed border-[#d8dde6] bg-[#f8fafc] px-4 py-5 text-center text-sm font-medium text-[#8a97a8]">
            选择一张本地图片作为画布背景
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[#d8dde6] text-sm font-medium text-[#111827] transition hover:border-[#1677ff] hover:text-[#1677ff]"
          >
            <i
              aria-hidden="true"
              className="iconfont icon-upload !text-[18px] leading-none"
            />
            选择图片
          </button>
          <button
            type="button"
            onClick={() => {
              setCanvasBackgroundImage(null);
              setErrorMessage("");
            }}
            className="h-10 rounded-[8px] border border-[#d8dde6] text-sm font-medium text-[#526681] transition hover:border-[#ff4d4f] hover:text-[#ff4d4f]"
          >
            移除贴图
          </button>
        </div>

        {errorMessage ? (
          <p className="text-sm font-medium text-[#ff4d4f]">{errorMessage}</p>
        ) : null}
      </div>
    </div>
  );
}

export default BackgroundImageControl;
