"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { type ArticleMeta, type Category, categories, formatDate } from "@/lib/content-types";
import { Img } from "./img";

/**
 * Searchable, filterable list of every article. Filters live in the URL (?angilal=, ?q=) and are
 * read on the client, so the page itself stays fully prerendered.
 */
export function Feed({ articles }: { articles: ArticleMeta[] }) {
  const [cat, setCat] = useState<string>("");
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    setCat(p.get("angilal") ?? "");
    setQ(p.get("q") ?? "");
    if (window.location.hash === "#hailt") input.current?.focus();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (cat) url.searchParams.set("angilal", cat);
    else url.searchParams.delete("angilal");
    if (q.trim()) url.searchParams.set("q", q.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [cat, q]);

  const counts = useMemo(
    () => Object.fromEntries((Object.keys(categories) as Category[]).map((c) => [c, articles.filter((a) => a.category === c).length])),
    [articles],
  );

  const term = q.trim().toLowerCase();
  const shown = articles.filter(
    (a) => (!cat || a.category === cat) && (!term || `${a.title} ${a.author ?? ""} ${a.summary} ${a.year}`.toLowerCase().includes(term)),
  );

  const chip = (value: string, label: string, n: number) => (
    <button
      key={value || "all"}
      type="button"
      aria-pressed={cat === value}
      onClick={() => setCat(value)}
      className="ui min-h-10 cursor-pointer rounded-full border border-line bg-card px-3.5 text-sm transition-[background-color,border-color,transform] duration-150 hover:border-muted active:scale-[0.97] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
    >
      {label} <span className="tabular ml-1 opacity-60">{n}</span>
    </button>
  );

  return (
    <section id="hailt" className="wrap pb-32">
      <div className="z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-y border-line bg-paper py-5 md:sticky md:top-header">
        <label className="flex h-11.5 max-w-md flex-[1_1_20rem] items-center gap-2.5 rounded-full border border-line bg-card px-4 text-muted transition-colors focus-within:border-ink">
          <span className="sr-only">Нийтлэлээс хайх</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4.5 shrink-0">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            ref={input}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Нэр, сонин, бүтээлийн нэрээр хайх"
            autoComplete="off"
            className="ui min-w-0 flex-1 bg-transparent text-base text-ink outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ангилал">
          {chip("", "Бүгд", articles.length)}
          {(Object.keys(categories) as Category[]).filter((c) => counts[c] > 0).map((c) => chip(c, categories[c], counts[c]))}
        </div>
      </div>

      <p className="ui mt-4 min-h-6 text-sm text-muted" aria-live="polite">
        {term || cat ? `${shown.length} нийтлэл олдлоо` : ""}
      </p>

      <ul>
        {shown.map((a) => (
          <li key={a.id} className="group relative grid grid-cols-[6rem_1fr] gap-4 border-b border-line py-7 md:grid-cols-[12.5rem_1fr] md:gap-7">
            <div className="aspect-[3/2] overflow-hidden rounded-lg bg-line/40">
              {a.images[0] ? (
                <Img name={a.images[0]} alt="" sizes="200px" className="size-full object-cover transition-transform duration-700 ease-(--ease-out) group-hover:scale-[1.04]" />
              ) : (
                <span className="grid h-full place-items-center font-display text-xl text-muted">{a.year}</span>
              )}
            </div>
            <div>
              <p className="ui mb-2 flex gap-3.5 text-xs text-muted">
                <span className="text-accent">{categories[a.category]}</span>
                <time dateTime={a.date}>{formatDate(a.date)}</time>
              </p>
              <h2 className="max-w-[52ch] font-serif text-base leading-snug font-medium tracking-normal md:text-lg">
                <Link href={`/niitlel/${a.id}`} className="stretch no-underline group-hover:text-accent">
                  {a.title}
                </Link>
              </h2>
              {a.summary && <p className="clamp-2 mt-2.5 max-w-[70ch] text-sm text-muted max-md:hidden">{a.summary}</p>}
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="py-12 text-muted">Хайлтад тохирох нийтлэл олдсонгүй. Өөр үгээр хайх эсвэл “Бүгд” ангиллыг сонгоно уу.</p>
      )}
    </section>
  );
}
