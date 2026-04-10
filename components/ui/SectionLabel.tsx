import type { ReactNode } from "react";

export function SectionLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={`text-xs font-medium uppercase tracking-wider text-zinc-500 ${className}`}
    >
      {children}
    </h2>
  );
}
