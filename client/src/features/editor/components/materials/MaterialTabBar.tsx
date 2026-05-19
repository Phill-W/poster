import type { MaterialTab } from "../../types";

const materialTabs: Array<{
  key: MaterialTab;
  label: string;
  iconClass: string;
}> = [
  { key: "text", label: "文本", iconClass: "icon-type-outline" },
  { key: "shape", label: "形状", iconClass: "icon-shapes" },
  { key: "image", label: "图片", iconClass: "icon-image" },
];

type MaterialTabBarProps = {
  activeTab: MaterialTab;
  onChange: (tab: MaterialTab) => void;
};

function MaterialTabBar({ activeTab, onChange }: MaterialTabBarProps) {
  return (
    <nav className="border-r border-[#edf0f5] bg-[#fbfdff]">
      {materialTabs.map((tab) => {
        const active = tab.key === activeTab;

        return (
          <button
            type="button"
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`relative flex h-[76px] w-full flex-col items-center justify-center gap-1 text-[13px] transition ${
              active
                ? "bg-[#eef6ff] font-semibold text-[#1677ff]"
                : "text-[#8a97a8] hover:bg-[#f6f8fb]"
            }`}
          >
            {active ? (
              <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-[#1677ff]" />
            ) : null}
            <span className="flex h-7 w-7 items-center justify-center leading-none">
              <i
                aria-hidden="true"
                className={`iconfont ${tab.iconClass} !text-[25px] leading-none`}
              />
            </span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default MaterialTabBar;
