import { useEffect, useRef, useState } from "react";

import lineThroughIcon from "../../../../assets/iconfont/won-sign-svgrepo-com.svg";
import {
  ColorField,
  IconButton,
  NumberInput,
  SegmentedIconGroup,
  Slider,
} from "../../../../shared/components/ui";
import type { TextElement } from "../../types";
import { useEditorStore } from "../../store/editor.store";

type TextInspectorProps = {
  element: TextElement;
};

type ShadowNumberKey = "shadowBlur" | "shadowOffsetX" | "shadowOffsetY";

const systemFonts = [
  "Microsoft YaHei",
  "SimHei",
  "SimSun",
  "KaiTi",
  "FangSong",
  "PingFang SC",
  "Source Han Sans SC",
  "Noto Sans CJK SC",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Courier New",
];

const shadowControls: Array<{
  label: string;
  key: ShadowNumberKey;
  max: number;
}> = [
  { label: "X 偏移", key: "shadowOffsetX", max: 80 },
  { label: "Y 偏移", key: "shadowOffsetY", max: 80 },
  { label: "模糊", key: "shadowBlur", max: 80 },
];

const textAlignOptions = [
  { value: "left", icon: "icon-editor-left-alignment", label: "左对齐" },
  { value: "center", icon: "icon-editor-center-alignment", label: "居中对齐" },
  { value: "right", icon: "icon-editor-right-alignment", label: "右对齐" },
] as const;

const layoutOptions = [
  { mode: "left", icon: "icon-align-horizontal-justify-start", label: "画布居左" },
  { mode: "center", icon: "icon-align-horizontal-justify-center", label: "水平居中" },
  { mode: "right", icon: "icon-align-horizontal-justify-end", label: "画布居右" },
  { mode: "top", icon: "icon-align-vertical-justify-start", label: "画布居上" },
  { mode: "middle", icon: "icon-align-center-vertical", label: "垂直居中" },
  { mode: "bottom", icon: "icon-align-vertical-justify-end", label: "画布居下" },
] as const;

function TextInspector({ element }: TextInspectorProps) {
  const updateTextElement = useEditorStore((state) => state.updateTextElement);
  const alignElement = useEditorStore((state) => state.alignElement);
  const [isFontListOpen, setIsFontListOpen] = useState(false);
  const fontPickerRef = useRef<HTMLDivElement | null>(null);
  const opacityPercent = Math.round(element.opacity * 100);

  useEffect(() => {
    if (!isFontListOpen) {
      return;
    }

    const closeOnPointerDown = (event: PointerEvent) => {
      if (!fontPickerRef.current?.contains(event.target as Node)) {
        setIsFontListOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFontListOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnPointerDown);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnPointerDown);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isFontListOpen]);

  return (
    <div className="pb-10">
      <div className="border-b border-[#edf0f5] px-5 py-4">
        <h2 className="text-[22px] font-black tracking-[-0.02em]">文字</h2>
      </div>

      <section className="space-y-4 px-5 py-4">
        <h3 className="text-[16px] font-semibold text-[#111827]">文字样式</h3>

        <label className="grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">字体</span>
          <div ref={fontPickerRef} className="relative min-w-0">
            <div className="flex h-9 items-center gap-2 rounded-[7px] border border-[#dfe4ec] bg-white px-3">
              <input
                value={element.fontFamily}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) =>
                  updateTextElement(element.id, {
                    fontFamily: event.target.value,
                  })
                }
                className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#111827] outline-none"
                aria-label="字体"
              />
              <button
                type="button"
                onClick={() => setIsFontListOpen((current) => !current)}
                className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#526681] transition hover:bg-[#f1f6ff] hover:text-[#1677ff]"
                aria-label="选择字体"
                title="选择字体"
              >
                <i
                  aria-hidden="true"
                  className="iconfont icon-type !text-[19px] leading-none"
                />
              </button>
            </div>
            {isFontListOpen ? (
              <div className="absolute left-0 right-0 top-10 z-20 max-h-72 overflow-auto rounded-[7px] border border-[#dfe4ec] bg-white py-1 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                {systemFonts.map((fontFamily) => {
                  const isActive = fontFamily === element.fontFamily;

                  return (
                    <button
                      key={fontFamily}
                      type="button"
                      onClick={() => {
                        updateTextElement(element.id, { fontFamily });
                        setIsFontListOpen(false);
                      }}
                      className={`flex h-9 w-full items-center px-3 text-left text-[14px] transition ${
                        isActive
                          ? "bg-[#eef6ff] text-[#1677ff]"
                          : "text-[#111827] hover:bg-[#f6fbff]"
                      }`}
                      style={{ fontFamily }}
                    >
                      <span className="truncate">{fontFamily}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </label>

        <div className="grid grid-cols-[48px_1fr_98px] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">字号</span>
          <NumberInput
            value={element.fontSize}
            min={8}
            max={160}
            ariaLabel="字号"
            onChange={(fontSize) => updateTextElement(element.id, { fontSize })}
          />
          <ColorField
            value={element.fill}
            ariaLabel="文字颜色"
            onChange={(fill) => updateTextElement(element.id, { fill })}
          />
        </div>

        <div className="grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">样式</span>
          <div className="grid grid-cols-4 gap-2">
            <IconButton
              icon="icon-bold"
              label="加粗"
              active={element.fontWeight === "bold"}
              onClick={() =>
                updateTextElement(element.id, {
                  fontWeight: element.fontWeight === "bold" ? "normal" : "bold",
                })
              }
            />
            <IconButton
              icon="icon-italic"
              label="斜体"
              active={element.fontStyle === "italic"}
              onClick={() =>
                updateTextElement(element.id, {
                  fontStyle: element.fontStyle === "italic" ? "normal" : "italic",
                })
              }
            />
            <IconButton
              icon="icon-underline"
              label="下划线"
              active={element.textDecoration === "underline"}
              onClick={() =>
                updateTextElement(element.id, {
                  textDecoration:
                    element.textDecoration === "underline" ? "" : "underline",
                })
              }
            />
            <IconButton
              iconSrc={lineThroughIcon}
              label="删除线"
              active={element.textDecoration === "line-through"}
              onClick={() =>
                updateTextElement(element.id, {
                  textDecoration:
                    element.textDecoration === "line-through"
                      ? ""
                      : "line-through",
                })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">对齐</span>
          <SegmentedIconGroup
            value={element.align}
            options={[...textAlignOptions]}
            onChange={(align) => updateTextElement(element.id, { align })}
          />
        </div>

        <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
          <span className="whitespace-nowrap text-[14px] text-[#1f2937]">字距</span>
          <Slider
            min={-10}
            max={40}
            value={element.letterSpacing}
            ariaLabel="字距"
            onChange={(letterSpacing) =>
              updateTextElement(element.id, { letterSpacing })
            }
          />
          <NumberInput
            value={element.letterSpacing}
            min={-10}
            max={40}
            ariaLabel="字距"
            onChange={(letterSpacing) =>
              updateTextElement(element.id, { letterSpacing })
            }
          />
        </div>

        <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
          <span className="whitespace-nowrap text-[14px] text-[#1f2937]">行高</span>
          <Slider
            min={0.8}
            max={2.5}
            step={0.1}
            value={element.lineHeight}
            ariaLabel="行高"
            onChange={(lineHeight) =>
              updateTextElement(element.id, { lineHeight })
            }
          />
          <NumberInput
            value={element.lineHeight}
            min={0.8}
            max={2.5}
            step={0.1}
            ariaLabel="行高"
            onChange={(lineHeight) => updateTextElement(element.id, { lineHeight })}
          />
        </div>

        <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
          <span className="whitespace-nowrap text-[14px] text-[#1f2937]">透明</span>
          <Slider
            min={0}
            max={100}
            value={opacityPercent}
            ariaLabel="透明度"
            onChange={(opacity) =>
              updateTextElement(element.id, { opacity: opacity / 100 })
            }
          />
          <NumberInput
            value={opacityPercent}
            min={0}
            max={100}
            ariaLabel="透明度"
            onChange={(opacity) =>
              updateTextElement(element.id, { opacity: opacity / 100 })
            }
          />
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#111827]">阴影</h3>
          <button
            type="button"
            onClick={() =>
              updateTextElement(element.id, {
                shadowEnabled: !element.shadowEnabled,
              })
            }
            className={`h-7 w-12 rounded-full p-1 transition ${
              element.shadowEnabled ? "bg-[#1677ff]" : "bg-[#d8dee9]"
            }`}
            aria-label="切换阴影"
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white shadow-sm transition ${
                element.shadowEnabled ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">颜色</span>
          <ColorField
            value={element.shadowColor}
            ariaLabel="阴影颜色"
            onChange={(shadowColor) =>
              updateTextElement(element.id, { shadowColor })
            }
          />
        </div>

        {shadowControls.map(({ label, key, max }) => (
          <div
            key={key}
            className="mb-3 grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2"
          >
            <span className="whitespace-nowrap text-[14px] text-[#1f2937]">{label}</span>
            <Slider
              min={-80}
              max={max}
              value={element[key]}
              disabled={!element.shadowEnabled}
              ariaLabel={label}
              onChange={(value) => updateTextElement(element.id, { [key]: value })}
            />
            <NumberInput
              value={element[key]}
              min={key === "shadowBlur" ? 0 : -80}
              max={max}
              disabled={!element.shadowEnabled}
              ariaLabel={label}
              onChange={(value) => updateTextElement(element.id, { [key]: value })}
            />
          </div>
        ))}
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">布局</h3>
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

export default TextInspector;
