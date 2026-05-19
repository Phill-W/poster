import { SHAPE_CATEGORIES } from "../../constants/shapeLibrary";
import type { ShapeCategory } from "../../types";

type ShapeCategoryTabsProps = {
  activeCategory: ShapeCategory;
  onChange: (category: ShapeCategory) => void;
};

function ShapeCategoryTabs({
  activeCategory,
  onChange,
}: ShapeCategoryTabsProps) {
  return (
    <div className="grid h-11 grid-cols-3 rounded-[9px] bg-[#eef2f7] p-1">
      {SHAPE_CATEGORIES.map((category) => {
        const active = category.key === activeCategory;

        return (
          <button
            key={category.key}
            type="button"
            onClick={() => onChange(category.key)}
            className={`rounded-[7px] text-[17px] font-semibold transition ${
              active
                ? "bg-white text-[#111827] shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
                : "text-[#526681] hover:text-[#1677ff]"
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}

export default ShapeCategoryTabs;
