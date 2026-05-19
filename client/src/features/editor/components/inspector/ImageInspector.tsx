import { useRef, useState } from "react";

import {
  ColorField,
  IconButton,
  NumberInput,
  Slider,
  Switch,
} from "../../../../shared/components/ui";
import { uploadImageToOss } from "../../services/ossUpload.service";
import { useEditorStore } from "../../store/editor.store";
import type {
  ImageElement,
  ImageFilterName,
  ImageMaskType,
  ImageStrokeStyle,
} from "../../types";

type ImageInspectorProps = {
  element: ImageElement;
};

type FilterOption = {
  label: string;
  name: ImageFilterName;
  cssValue: string;
};

const filterOptions: FilterOption[] = [
  { label: "原图", name: "none", cssValue: "none" },
  { label: "灰度", name: "grayscale", cssValue: "grayscale(100%)" },
  { label: "复古", name: "sepia", cssValue: "sepia(80%)" },
  { label: "高亮", name: "bright", cssValue: "brightness(1.2)" },
  { label: "对比", name: "contrast", cssValue: "contrast(1.2)" },
  { label: "模糊", name: "blur", cssValue: "blur(2px)" },
];

const strokeStyles: Array<{ label: string; value: ImageStrokeStyle }> = [
  { label: "实线", value: "solid" },
  { label: "虚线", value: "dashed" },
  { label: "点线", value: "dotted" },
];

const maskOptions: Array<{ label: string; value: ImageMaskType }> = [
  { label: "无", value: "none" },
  { label: "圆形", value: "circle" },
  { label: "圆角", value: "rounded" },
];

const shadowControls: Array<{
  label: string;
  key: "offsetX" | "offsetY" | "blur";
  min: number;
  max: number;
}> = [
  { label: "水平", key: "offsetX", min: -100, max: 100 },
  { label: "垂直", key: "offsetY", min: -100, max: 100 },
  { label: "模糊", key: "blur", min: 0, max: 100 },
];

const layoutOptions = [
  { mode: "left", icon: "icon-align-horizontal-justify-start", label: "左对齐" },
  {
    mode: "center",
    icon: "icon-align-horizontal-justify-center",
    label: "水平居中",
  },
  { mode: "right", icon: "icon-align-horizontal-justify-end", label: "右对齐" },
  { mode: "top", icon: "icon-align-vertical-justify-start", label: "顶部对齐" },
  { mode: "middle", icon: "icon-align-center-vertical", label: "垂直居中" },
  { mode: "bottom", icon: "icon-align-vertical-justify-end", label: "底部对齐" },
] as const;

function ImageInspector({ element }: ImageInspectorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [cropNotice, setCropNotice] = useState(false);
  const updateImageElement = useEditorStore((state) => state.updateImageElement);
  const replaceImageElement = useEditorStore((state) => state.replaceImageElement);
  const addUploadedImageAsset = useEditorStore(
    (state) => state.addUploadedImageAsset,
  );
  const alignElement = useEditorStore((state) => state.alignElement);
  const opacityPercent = Math.round(element.opacity * 100);

  const updateStroke = (patch: Partial<ImageElement["stroke"]>) => {
    updateImageElement(element.id, {
      stroke: {
        ...element.stroke,
        ...patch,
      },
    });
  };

  const updateShadow = (patch: Partial<ImageElement["shadow"]>) => {
    updateImageElement(element.id, {
      shadow: {
        ...element.shadow,
        ...patch,
      },
    });
  };

  const replaceWithFile = async (file: File) => {
    setReplaceError(null);

    try {
      const asset = await uploadImageToOss(file);
      replaceImageElement(element.id, asset);
      addUploadedImageAsset(asset);
    } catch (error) {
      setReplaceError(
        error instanceof Error ? error.message : "替换图片失败，请重试",
      );
    }
  };

  return (
    <div className="pb-8">
      <div className="border-b border-[#edf0f5] px-5 py-4">
        <h2 className="text-[25px] font-black tracking-[-0.03em]">图片</h2>
      </div>

      <section className="space-y-4 px-5 py-4">
        <div className="overflow-hidden rounded-[10px] border border-[#edf0f5] bg-[#f8fafc] p-2">
          <div className="aspect-[4/3] overflow-hidden rounded-[8px] bg-white">
            <img
              src={element.thumbnailSrc ?? element.src}
              alt="当前图片"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              void replaceWithFile(file);
            }

            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="h-10 w-full rounded-[8px] bg-[#1677ff] text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(22,119,255,0.22)] transition hover:bg-[#0f68e8]"
        >
          替换图片
        </button>
        {replaceError ? (
          <p className="text-[13px] text-[#ef4444]">{replaceError}</p>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCropNotice(true)}
            className="h-10 min-w-0 whitespace-nowrap rounded-[7px] border border-[#dfe4ec] bg-white px-2 text-[13px] font-semibold text-[#334155] transition hover:border-[#9dccff] hover:text-[#1677ff]"
          >
            裁剪
          </button>
          <button
            type="button"
            onClick={() =>
              updateImageElement(element.id, { flipX: !element.flipX })
            }
            className={`h-10 min-w-0 whitespace-nowrap rounded-[7px] border px-2 text-[13px] font-semibold transition ${
              element.flipX
                ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                : "border-[#dfe4ec] bg-white text-[#334155] hover:border-[#9dccff]"
            }`}
          >
            水平翻转
          </button>
          <button
            type="button"
            onClick={() =>
              updateImageElement(element.id, { flipY: !element.flipY })
            }
            className={`h-10 min-w-0 whitespace-nowrap rounded-[7px] border px-2 text-[13px] font-semibold transition ${
              element.flipY
                ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                : "border-[#dfe4ec] bg-white text-[#334155] hover:border-[#9dccff]"
            }`}
          >
            垂直翻转
          </button>
          <button
            type="button"
            onClick={() =>
              updateImageElement(element.id, {
                mask:
                  element.mask.type === "rounded"
                    ? { type: "none", borderRadius: 0 }
                    : { type: "rounded", borderRadius: 24 },
              })
            }
            className={`h-10 min-w-0 whitespace-nowrap rounded-[7px] border px-2 text-[13px] font-semibold transition ${
              element.mask.type === "rounded"
                ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                : "border-[#dfe4ec] bg-white text-[#334155] hover:border-[#9dccff]"
            }`}
          >
            蒙版
          </button>
        </div>
        {cropNotice ? (
          <p className="text-[13px] text-[#64748b]">裁剪框会在后端接入阶段补齐。</p>
        ) : null}
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <h3 className="mb-3 text-[16px] font-semibold text-[#111827]">滤镜</h3>
        <div className="grid grid-cols-3 gap-2">
          {filterOptions.map((filter) => (
            <button
              key={filter.name}
              type="button"
              onClick={() =>
                updateImageElement(element.id, {
                  filter: {
                    name: filter.name,
                    cssValue: filter.cssValue,
                  },
                })
              }
              className={`h-8 rounded-[7px] border text-[13px] font-semibold transition ${
                element.filter.name === filter.name
                  ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                  : "border-[#dfe4ec] bg-white text-[#475569] hover:border-[#9dccff]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <h3 className="mb-3 text-[16px] font-semibold text-[#111827]">蒙版</h3>
        <div className="grid grid-cols-3 gap-2">
          {maskOptions.map((mask) => (
            <button
              key={mask.value}
              type="button"
              onClick={() =>
                updateImageElement(element.id, {
                  mask: {
                    type: mask.value,
                    borderRadius: mask.value === "rounded" ? 24 : 0,
                  },
                })
              }
              className={`h-8 rounded-[7px] border text-[13px] font-semibold transition ${
                element.mask.type === mask.value
                  ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
                  : "border-[#dfe4ec] bg-white text-[#475569] hover:border-[#9dccff]"
              }`}
            >
              {mask.label}
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
          <span className="whitespace-nowrap text-[14px] text-[#1f2937]">透明</span>
          <Slider
            min={0}
            max={100}
            value={opacityPercent}
            ariaLabel="图片透明度"
            onChange={(opacity) =>
              updateImageElement(element.id, { opacity: opacity / 100 })
            }
          />
          <NumberInput
            value={opacityPercent}
            min={0}
            max={100}
            ariaLabel="图片透明度"
            onChange={(opacity) =>
              updateImageElement(element.id, { opacity: opacity / 100 })
            }
          />
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#111827]">描边</h3>
          <Switch
            checked={element.stroke.enabled}
            ariaLabel="图片描边"
            onChange={(enabled) => updateStroke({ enabled })}
          />
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-[48px_1fr] items-center gap-3">
            <span className="text-[14px] text-[#1f2937]">颜色</span>
            <ColorField
              value={element.stroke.color}
              ariaLabel="图片描边颜色"
              onChange={(color) => updateStroke({ color })}
            />
          </div>
          <div className="grid grid-cols-[48px_1fr] items-center gap-3">
            <span className="text-[14px] text-[#1f2937]">样式</span>
            <select
              value={element.stroke.style}
              disabled={!element.stroke.enabled}
              onChange={(event) =>
                updateStroke({ style: event.target.value as ImageStrokeStyle })
              }
              className="h-9 rounded-[7px] border border-[#dfe4ec] bg-white px-3 text-[14px] outline-none disabled:bg-[#f4f6f9] disabled:text-[#8a97a8]"
            >
              {strokeStyles.map((style) => (
                <option key={style.value} value={style.value}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
            <span className="whitespace-nowrap text-[14px] text-[#1f2937]">粗细</span>
            <Slider
              min={1}
              max={24}
              value={element.stroke.width}
              disabled={!element.stroke.enabled}
              ariaLabel="图片描边粗细"
              onChange={(width) => updateStroke({ width })}
            />
            <NumberInput
              value={element.stroke.width}
              min={1}
              max={24}
              disabled={!element.stroke.enabled}
              ariaLabel="图片描边粗细"
              onChange={(width) => updateStroke({ width })}
            />
          </div>
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#111827]">阴影</h3>
          <Switch
            checked={element.shadow.enabled}
            ariaLabel="图片阴影"
            onChange={(enabled) => updateShadow({ enabled })}
          />
        </div>

        <div className="mb-4 grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">颜色</span>
          <ColorField
            value={element.shadow.color}
            ariaLabel="图片阴影颜色"
            onChange={(color) => updateShadow({ color })}
          />
        </div>

        {shadowControls.map(({ label, key, min, max }) => (
          <div
            key={key}
            className="mb-3 grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2"
          >
            <span className="whitespace-nowrap text-[14px] text-[#1f2937]">{label}</span>
            <Slider
              min={min}
              max={max}
              value={element.shadow[key]}
              disabled={!element.shadow.enabled}
              ariaLabel={`图片阴影${label}`}
              onChange={(value) => updateShadow({ [key]: value })}
            />
            <NumberInput
              value={element.shadow[key]}
              min={min}
              max={max}
              disabled={!element.shadow.enabled}
              ariaLabel={`图片阴影${label}`}
              onChange={(value) => updateShadow({ [key]: value })}
            />
          </div>
        ))}
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">排版</h3>
        <div className="grid grid-cols-6 gap-2">
          {layoutOptions.map((option) => (
            <IconButton
              key={option.mode}
              icon={option.icon}
              label={option.label}
              onClick={() => alignElement(element.id, option.mode)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default ImageInspector;
