import {
  ColorField,
  IconButton,
  NumberInput,
  Slider,
  Switch,
} from "../../../../shared/components/ui";
import { RECOMMENDED_COLORS } from "../../constants/colors";
import type { ShapeElement } from "../../types";
import { useEditorStore } from "../../store/editor.store";

type ShapeInspectorProps = {
  element: ShapeElement;
};

type ShadowNumberKey = "shadowBlur" | "shadowOffsetX" | "shadowOffsetY";

const shadowControls: Array<{
  label: string;
  key: ShadowNumberKey;
  min: number;
  max: number;
}> = [
  { label: "X 偏移", key: "shadowOffsetX", min: -80, max: 80 },
  { label: "Y 偏移", key: "shadowOffsetY", min: -80, max: 80 },
  { label: "模糊", key: "shadowBlur", min: 0, max: 80 },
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

function ShapeInspector({ element }: ShapeInspectorProps) {
  const updateShapeElement = useEditorStore((state) => state.updateShapeElement);
  const alignElement = useEditorStore((state) => state.alignElement);
  const opacityPercent = Math.round(element.opacity * 100);

  return (
    <div className="pb-8">
      <div className="border-b border-[#edf0f5] px-5 py-4">
        <h2 className="text-[25px] font-black tracking-[-0.03em]">图形</h2>
      </div>

      <section className="space-y-5 px-5 py-4">
        <div>
          <h3 className="mb-3 text-[18px] font-medium">当前背景色</h3>
          <ColorField
            value={element.fill}
            ariaLabel="图形填充色"
            onChange={(fill) => updateShapeElement(element.id, { fill })}
          />
        </div>

        <div>
          <h3 className="mb-3 text-[19px] font-bold">推荐颜色</h3>
          <div className="grid grid-cols-10 gap-2">
            {RECOMMENDED_COLORS.map((color) => {
              const active = color === element.fill;

              return (
                <button
                  key={color}
                  type="button"
                  aria-label={`使用颜色 ${color}`}
                  onClick={() => updateShapeElement(element.id, { fill: color })}
                  className={`h-7 w-7 rounded-[5px] border transition focus-visible:ring-2 focus-visible:ring-[#1677ff]/45 ${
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

        <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
          <span className="whitespace-nowrap text-[14px] text-[#1f2937]">透明</span>
          <Slider
            min={0}
            max={100}
            value={opacityPercent}
            ariaLabel="图形透明度"
            onChange={(opacity) =>
              updateShapeElement(element.id, { opacity: opacity / 100 })
            }
          />
          <NumberInput
            value={opacityPercent}
            min={0}
            max={100}
            ariaLabel="图形透明度"
            onChange={(opacity) =>
              updateShapeElement(element.id, { opacity: opacity / 100 })
            }
          />
        </div>
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#111827]">描边</h3>
          <Switch
            checked={element.strokeEnabled}
            ariaLabel="切换描边"
            onChange={(strokeEnabled) =>
              updateShapeElement(element.id, { strokeEnabled })
            }
          />
        </div>

        {element.strokeEnabled ? (
          <div className="space-y-3">
            <div className="grid grid-cols-[48px_1fr] items-center gap-3">
              <span className="text-[14px] text-[#1f2937]">颜色</span>
              <ColorField
                value={element.stroke}
                ariaLabel="描边颜色"
                onChange={(stroke) => updateShapeElement(element.id, { stroke })}
              />
            </div>
            <div className="grid grid-cols-[54px_minmax(0,1fr)_76px] items-center gap-2">
              <span className="whitespace-nowrap text-[14px] text-[#1f2937]">宽度</span>
              <Slider
                min={1}
                max={24}
                value={element.strokeWidth}
                ariaLabel="描边宽度"
                onChange={(strokeWidth) =>
                  updateShapeElement(element.id, { strokeWidth })
                }
              />
              <NumberInput
                value={element.strokeWidth}
                min={1}
                max={24}
                ariaLabel="描边宽度"
                onChange={(strokeWidth) =>
                  updateShapeElement(element.id, { strokeWidth })
                }
              />
            </div>
          </div>
        ) : null}
      </section>

      <section className="border-t border-[#edf0f5] px-5 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#111827]">阴影</h3>
          <Switch
            checked={element.shadowEnabled}
            ariaLabel="切换阴影"
            onChange={(shadowEnabled) =>
              updateShapeElement(element.id, { shadowEnabled })
            }
          />
        </div>

        <div className="mb-4 grid grid-cols-[48px_1fr] items-center gap-3">
          <span className="text-[14px] text-[#1f2937]">颜色</span>
          <ColorField
            value={element.shadowColor}
            ariaLabel="阴影颜色"
            onChange={(shadowColor) =>
              updateShapeElement(element.id, { shadowColor })
            }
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
              value={element[key]}
              disabled={!element.shadowEnabled}
              ariaLabel={label}
              onChange={(value) => updateShapeElement(element.id, { [key]: value })}
            />
            <NumberInput
              value={element[key]}
              min={min}
              max={max}
              disabled={!element.shadowEnabled}
              ariaLabel={label}
              onChange={(value) => updateShapeElement(element.id, { [key]: value })}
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

export default ShapeInspector;
