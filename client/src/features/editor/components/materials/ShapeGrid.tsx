import {
  getShapePreviewColor,
  type ShapeAsset,
} from "../../constants/shapeLibrary";

type ShapeGridProps = {
  assets: ShapeAsset[];
  pendingShapeAssetId: string | null;
  onSelect: (shapeId: string) => void;
};

function ShapeAssetPreview({ asset }: { asset: ShapeAsset }) {
  const previewColor = getShapePreviewColor();

  return (
    <svg
      viewBox={`${asset.viewBoxX} ${asset.viewBoxY} ${asset.viewBoxWidth} ${asset.viewBoxHeight}`}
      className="h-full w-full"
      aria-hidden="true"
    >
      {asset.paths.map((path) => (
        <path
          key={path.d}
          d={path.d}
          fill={path.fill ?? (path.mode === "fill" ? previewColor : "none")}
          fillRule={path.fillRule}
          stroke={path.stroke ?? (path.mode === "stroke" ? previewColor : undefined)}
          strokeLinecap={path.strokeLinecap}
          strokeLinejoin={path.strokeLinejoin}
          strokeWidth={path.strokeWidth}
        />
      ))}
    </svg>
  );
}

function ShapeGrid({ assets, pendingShapeAssetId, onSelect }: ShapeGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {assets.map((asset) => {
        const active = asset.id === pendingShapeAssetId;

        return (
          <button
            key={asset.id}
            type="button"
            onClick={() => onSelect(asset.id)}
            className={`flex h-[138px] flex-col items-center justify-center gap-2 rounded-[8px] border bg-[#f3f4f6] p-3 transition ${
              active
                ? "border-[#1677ff] bg-[#eef6ff] shadow-[0_0_0_1px_#1677ff]"
                : "border-transparent hover:border-[#9dccff] hover:bg-[#f8fbff]"
            }`}
            title={asset.name}
          >
            <span className="flex h-24 w-full items-center justify-center overflow-hidden">
              <ShapeAssetPreview asset={asset} />
            </span>
            <span className="max-w-full truncate text-[13px] font-medium text-[#526681]">
              {asset.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default ShapeGrid;
