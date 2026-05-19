type SwitchProps = {
  checked: boolean;
  ariaLabel: string;
  onChange: (checked: boolean) => void;
};

function Switch({ checked, ariaLabel, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`h-7 w-12 rounded-full p-1 transition ${
        checked ? "bg-[#1677ff]" : "bg-[#d8dee9]"
      }`}
      aria-label={ariaLabel}
      aria-pressed={checked}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow-sm transition ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

export default Switch;
