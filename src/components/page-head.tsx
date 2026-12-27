import type { ReactNode } from "react";
import { SplitTitle } from "./split-title";

/** Interior page header: large title on the left, short intro on the right. */
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="wrap grid items-end gap-x-24 gap-y-6 pt-[clamp(2.5rem,6vw,6rem)] pb-[clamp(2rem,4vw,3.5rem)] md:grid-cols-[1.2fr_1fr]">
      <SplitTitle className="text-3xl tracking-tighter">{title}</SplitTitle>
      {children && <p className="max-w-[46ch] pb-1.5 text-muted">{children}</p>}
    </header>
  );
}
