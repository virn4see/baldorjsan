import Link from "next/link";
import type { ReactNode } from "react";

/** Page title, its main button, and the notice after a save or a delete (?ok=). */
export function Head({ title, children, ok, back }: { title: string; children?: ReactNode; ok?: string; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-11 items-center text-sm text-muted">
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-sans text-xl font-semibold">{title}</h1>
        {children}
      </div>
      {ok && (
        <p role="status" className="mt-5 rounded-lg bg-band px-4 py-3 text-sm">
          {ok === "deleted" ? "Устгалаа." : "Хадгаллаа. Сайтад шууд шинэчлэгдсэн."}
        </p>
      )}
    </header>
  );
}

export const Draft = () => <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">Нуусан</span>;

export const stamp = (d: Date) => new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ulaanbaatar" }).format(d).replaceAll("-", ".");
