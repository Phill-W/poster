import type { ReactNode } from "react";

type PanelSectionProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

function PanelSection({ title, children, className = "" }: PanelSectionProps) {
  return (
    <section className={`border-t border-[#edf0f5] px-5 py-4 ${className}`}>
      {title ? (
        <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  );
}

export default PanelSection;
