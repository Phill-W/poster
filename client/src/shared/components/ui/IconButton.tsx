type IconButtonIconProps =
  | {
      icon: string;
      iconSrc?: never;
    }
  | {
      icon?: never;
      iconSrc: string;
    };

type IconButtonProps = IconButtonIconProps & {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

function IconButton({
  icon,
  iconSrc,
  label,
  active = false,
  disabled = false,
  onClick,
}: IconButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-9 min-w-0 items-center justify-center rounded-[7px] border text-[#1f2937] transition ${
        active
          ? "border-[#1677ff] bg-[#eef6ff] text-[#1677ff]"
          : "border-[#dfe4ec] bg-white hover:border-[#9dccff] hover:bg-[#f6fbff] hover:text-[#1677ff]"
      } disabled:border-[#edf0f5] disabled:bg-[#f4f6f9] disabled:text-[#b7beca]`}
    >
      {iconSrc ? (
        <img
          aria-hidden="true"
          src={iconSrc}
          alt=""
          className="h-[18px] w-[18px]"
        />
      ) : (
        <i
          aria-hidden="true"
          className={`iconfont ${icon} !text-[18px] leading-none`}
        />
      )}
    </button>
  );
}

export default IconButton;
