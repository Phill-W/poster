import { useState } from "react";

type NumberInputProps = {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  unitLabel?: string;
  ariaLabel: string;
  onChange: (value: number) => void;
};

function clamp(value: number, min?: number, max?: number) {
  let nextValue = value;

  if (typeof min === "number") {
    nextValue = Math.max(min, nextValue);
  }

  if (typeof max === "number") {
    nextValue = Math.min(max, nextValue);
  }

  return nextValue;
}

function NumberInput({
  value,
  min,
  max,
  step = 1,
  disabled = false,
  unitLabel,
  ariaLabel,
  onChange,
}: NumberInputProps) {
  const [draft, setDraft] = useState(String(value));
  const [isEditing, setIsEditing] = useState(false);
  const displayValue = isEditing ? draft : String(value);

  const commitValue = (rawValue: string) => {
    const parsedValue = Number(rawValue);
    setIsEditing(false);

    if (!Number.isFinite(parsedValue)) {
      setDraft(String(value));
      return;
    }

    const nextValue = clamp(parsedValue, min, max);
    onChange(nextValue);
    setDraft(String(nextValue));
  };

  const nudge = (direction: 1 | -1) => {
    const baseValue = Number(displayValue);
    const currentValue = Number.isFinite(baseValue) ? baseValue : value;
    const nextValue = clamp(currentValue + step * direction, min, max);

    onChange(nextValue);
    setDraft(String(nextValue));
  };

  return (
    <div
      className={`flex h-9 w-full min-w-0 items-center overflow-hidden rounded-[7px] bg-[#f1f3f6] pl-2 text-[14px] font-semibold tabular-nums ${
        disabled ? "text-[#8a97a8]" : "text-[#111827]"
      }`}
    >
      <input
        type="text"
        inputMode="decimal"
        value={displayValue}
        disabled={disabled}
        onFocus={(event) => {
          setIsEditing(true);
          setDraft(String(value));
          event.currentTarget.select();
        }}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => commitValue(draft)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            commitValue(draft);
            event.currentTarget.blur();
          }

          if (event.key === "Escape") {
            setIsEditing(false);
            setDraft(String(value));
            event.currentTarget.blur();
          }
        }}
        className="w-0 min-w-0 flex-1 bg-transparent pr-1 text-center outline-none disabled:cursor-not-allowed disabled:text-[#8a97a8]"
        aria-label={ariaLabel}
      />
      {unitLabel ? (
        <span className="px-1 text-xs text-[#8a97a8]">{unitLabel}</span>
      ) : null}
      {!disabled ? (
        <div className="flex h-full w-7 flex-col overflow-hidden rounded-r-[7px] text-[#8a97a8]">
          <button
            type="button"
            onClick={() => nudge(1)}
            className="flex min-h-0 flex-1 items-center justify-center hover:bg-[#e8edf5] hover:text-[#1677ff]"
            aria-label={`${ariaLabel}增加`}
          >
            <i
              aria-hidden="true"
              className="iconfont icon-chevron-up !text-[13px] leading-none"
            />
          </button>
          <button
            type="button"
            onClick={() => nudge(-1)}
            className="flex min-h-0 flex-1 items-center justify-center hover:bg-[#e8edf5] hover:text-[#1677ff]"
            aria-label={`${ariaLabel}减少`}
          >
            <i
              aria-hidden="true"
              className="iconfont icon-chevron-down !text-[13px] leading-none"
            />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default NumberInput;
