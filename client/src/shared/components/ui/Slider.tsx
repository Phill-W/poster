type SliderProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  ariaLabel: string;
  onChange: (value: number) => void;
};

function Slider({
  value,
  min,
  max,
  step,
  disabled = false,
  ariaLabel,
  onChange,
}: SliderProps) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
      className="w-full min-w-0 accent-[#8ec7ff] disabled:opacity-40"
      aria-label={ariaLabel}
    />
  );
}

export default Slider;
