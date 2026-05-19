import { SHAPE_LIBRARY } from "../../constants/shapeLibrary";
import { useEditorStore } from "../../store/editor.store";
import ShapeCategoryTabs from "./ShapeCategoryTabs";
import ShapeGrid from "./ShapeGrid";

function ShapeMaterialPanel() {
  const activeShapeCategory = useEditorStore(
    (state) => state.activeShapeCategory,
  );
  const pendingShapeAssetId = useEditorStore(
    (state) => state.pendingShapeAssetId,
  );
  const setActiveShapeCategory = useEditorStore(
    (state) => state.setActiveShapeCategory,
  );
  const setPendingShapeAsset = useEditorStore(
    (state) => state.setPendingShapeAsset,
  );
  const shapeAssets = SHAPE_LIBRARY.filter(
    (asset) => asset.category === activeShapeCategory,
  );

  return (
    <section className="min-h-0 overflow-y-auto bg-white px-4 py-4">
      <ShapeCategoryTabs
        activeCategory={activeShapeCategory}
        onChange={setActiveShapeCategory}
      />

      {pendingShapeAssetId ? (
        <div className="mt-3 flex items-center justify-between rounded-[6px] border border-dashed border-[#9dccff] bg-[#f3f8ff] px-3 py-2 text-[13px] font-medium text-[#1677ff]">
          <span>在画布上单击进行绘制</span>
          <button
            type="button"
            onClick={() => setPendingShapeAsset(null)}
            className="text-[#ff4d4f] transition hover:text-[#d9363e]"
          >
            取消
          </button>
        </div>
      ) : null}

      <div className="mt-3">
        <ShapeGrid
          assets={shapeAssets}
          pendingShapeAssetId={pendingShapeAssetId}
          onSelect={setPendingShapeAsset}
        />
      </div>
    </section>
  );
}

export default ShapeMaterialPanel;
