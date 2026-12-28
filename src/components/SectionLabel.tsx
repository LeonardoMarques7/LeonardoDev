import type { ReactNode } from "react";

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl/[30px] tracking-[-.03em] text-brand">{children}</h2>;
}
