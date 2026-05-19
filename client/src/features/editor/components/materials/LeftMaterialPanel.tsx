import { useEditorStore } from "../../store/editor.store";
import ImageMaterialPanel from "./ImageMaterialPanel";
import MaterialTabBar from "./MaterialTabBar";
import ShapeMaterialPanel from "./ShapeMaterialPanel";
import TextMaterialPanel from "./TextMaterialPanel";

function LeftMaterialPanel() {
  const activeMaterialTab = useEditorStore((state) => state.activeMaterialTab);
  const setActiveMaterialTab = useEditorStore(
    (state) => state.setActiveMaterialTab,
  );

  return (
    <aside className="grid min-h-0 grid-cols-[78px_344px] border-r border-[#e5e7eb] bg-white">
      <MaterialTabBar
        activeTab={activeMaterialTab}
        onChange={setActiveMaterialTab}
      />

      {activeMaterialTab === "text" ? <TextMaterialPanel /> : null}
      {activeMaterialTab === "shape" ? <ShapeMaterialPanel /> : null}
      {activeMaterialTab === "image" ? <ImageMaterialPanel /> : null}
    </aside>
  );
}

export default LeftMaterialPanel;
