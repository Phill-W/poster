import { useState } from "react";

import paletteIcon from "../../../assets/iconfont/palette-svgrepo-com.svg";
import ColorPickerPopover from "./ColorPickerPopover";

type ColorFieldProps = {
  value: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

function ColorField({ value, ariaLabel, onChange }: ColorFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex h-9 w-full items-center gap-2 rounded-[7px] border border-[#dfe4ec] bg-white px-3 transition hover:border-[#9dccff] hover:bg-[#f6fbff]"
        aria-label={ariaLabel}
      >
        <span
          className="h-5 min-w-12 flex-1 rounded-[3px] border border-[#d8dee9]"
          style={{ backgroundColor: value }}
        />
        <img
          aria-hidden="true"
          src={paletteIcon}
          alt=""
          className="h-[18px] w-[18px] opacity-75"
        />
      </button>
      {isOpen ? (
        <ColorPickerPopover
          value={value}
          onChange={onChange}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </div>
  );
}

export default ColorField;
