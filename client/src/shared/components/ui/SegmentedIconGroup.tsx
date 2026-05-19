type SegmentedIconOption<T extends string> = {
  value: T;
  icon: string;
  label: string;
};

type SegmentedIconGroupProps<T extends string> = {
  value: T;
  options: Array<SegmentedIconOption<T>>;
  onChange: (value: T) => void;
};

function SegmentedIconGroup<T extends string>({
  value,
  options,
  onChange,
}: SegmentedIconGroupProps<T>) {
  return (
    <div
      className="grid h-9 overflow-hidden rounded-[7px] border border-[#dfe4ec] bg-white"
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((option, index) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-label={option.label}
            title={option.label}
            className={`flex items-center justify-center text-[#1f2937] transition hover:bg-[#f6fbff] hover:text-[#1677ff] ${
              index < options.length - 1 ? "border-r border-[#dfe4ec]" : ""
            } ${
              isActive
                ? "bg-[#eef6ff] text-[#1677ff] outline outline-1 outline-[#1677ff]"
                : ""
            }`}
          >
            <i
              aria-hidden="true"
              className={`iconfont ${option.icon} !text-[19px] leading-none`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedIconGroup;
