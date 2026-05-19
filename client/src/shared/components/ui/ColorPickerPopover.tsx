import { useEffect, useRef } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";

import { normalizeHexColor } from "../../utils/color";

type ColorPickerPopoverProps = {
  value: string;
  onChange: (color: string) => void;
  onClose?: () => void;
};

function ColorPickerPopover({
  value,
  onChange,
  onClose,
}: ColorPickerPopoverProps) {
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (
        target instanceof Node &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        onClose?.();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose]);

  return (
    <div
      ref={popoverRef}
      className="absolute right-0 top-12 z-20 w-[236px] rounded-[12px] border border-[#dfe4ec] bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.18)]"
    >
      <HexColorPicker
        color={value}
        onChange={onChange}
        className="!h-[150px] !w-full"
      />
      <div className="mt-3 flex h-10 items-center gap-2 rounded-[8px] border border-[#dfe4ec] px-3">
        <span
          className="h-5 w-5 rounded border border-[#d8dee9]"
          style={{ backgroundColor: value }}
        />
        <HexColorInput
          color={value}
          onChange={(nextValue) => {
            const normalizedColor = normalizeHexColor(nextValue);

            if (normalizedColor) {
              onChange(normalizedColor);
            }
          }}
          prefixed
          className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[#111827] outline-none"
        />
      </div>
    </div>
  );
}

export default ColorPickerPopover;
