import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";

export const metadata: Metadata = { title: { default: "Удирдлага", template: "%s | Удирдлага" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="p-8 text-sm text-muted">Ачаалж байна…</p>}>{children}</Suspense>;
}
