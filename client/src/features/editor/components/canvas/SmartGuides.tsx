import { Line } from "react-konva";

import { useEditorStore } from "../../store/editor.store";

function SmartGuides() {
  const guides = useEditorStore((state) => state.smartGuides);
  const canvas = useEditorStore((state) => state.canvas);

  return (
    <>
      {guides.map((guide) =>
        guide.orientation === "vertical" ? (
          <Line
            key={`v-${guide.position}`}
            points={[guide.position, 0, guide.position, canvas.height]}
            stroke="#1677ff"
            strokeWidth={1}
            dash={[6, 4]}
            listening={false}
          />
        ) : (
          <Line
            key={`h-${guide.position}`}
            points={[0, guide.position, canvas.width, guide.position]}
            stroke="#1677ff"
            strokeWidth={1}
            dash={[6, 4]}
            listening={false}
          />
        ),
      )}
    </>
  );
}

export default SmartGuides;
