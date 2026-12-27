import Link from "next/link";
import { Arrow } from "@/components/arrow";
import { programs, registerHref } from "@/data/programs";
import type { ArticleMeta, Year } from "@/lib/content-types";

/** How many years each column shows; the heading links to the rest. */
const SHOWN = 3;

type Program = { key: string; title: string; href?: string; register: string; pending: string; entries: { year: number; title: string; by: string; href: string }[] };

function Column({ p }: { p: Program }) {
  const latest = [...p.entries].sort((a, b) => b.year - a.year).slice(0, SHOWN);
  return (
    <div className="flex flex-col border-line py-10 not-last:border-b lg:px-8 lg:py-12 lg:not-last:border-r lg:not-last:border-b-0 lg:first:pl-0 lg:last:pr-0">
      {/* As tall as the arrow button, so the lists start on one line whether or not the heading links */}
      <h2 className="flex min-h-11 items-center text-[clamp(1.6rem,0.9rem+1.2vw,2.1rem)] whitespace-nowrap">
        {p.href ? (
          <Link href={p.href} className="group flex w-full items-center justify-between gap-3 no-underline transition-colors duration-200 hover:text-accent">
            {p.title}
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-accent transition-[background-color,border-color,color] duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-white [&_svg]:size-4">
              <Arrow />
            </span>
          </Link>
        ) : (
          p.title
        )}
      </h2>

      <div className="mt-6 flex-1">
        {latest.length ? (
          <ol aria-label={`${p.title}, он оноор`}>
            {latest.map((e) => (
              <li key={`${e.year}-${e.href}-${e.title}`} className="border-t border-line">
                <Link href={e.href} className="group grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 py-4 no-underline">
                  <span className="tabular pt-px text-sm font-medium text-accent">{e.year}</span>
                  <span>
                    <span className="clamp-2 text-[0.9375rem] leading-snug font-medium transition-colors duration-200 group-hover:text-accent">{e.title}</span>
                    <span className="mt-1 block text-xs text-muted">{e.by}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="todo">{p.pending}</p>
        )}
      </div>

      <Link href={registerHref(p.key)} className="btn btn-ghost mt-8 self-start">
        {p.register}
      </Link>
    </div>
  );
}

/**
 * Straight under the hero: the foundation's three programmes, each with its latest entries year by year
 * and its own way to register, which opens the submission form with that programme chosen.
 */
export function Categories({ articles, years }: { articles: ArticleMeta[]; years: Year[] }) {
  const written = (category: string) =>
    articles.filter((a) => a.category === category).map((a) => ({ year: a.year, title: a.title, by: a.author ?? "", href: `/niitlel/${a.id}` }));
  const entries = {
    shagnal: years.map((y) => ({
      year: y.year,
      title: y.first.works,
      by: [y.first.names, y.first.outlet].filter(Boolean).join(", "),
      href: y.first.article ? `/niitlel/${y.first.article}` : "/shagnal",
    })),
    shuumj: written("shuumj"),
    esee: written("esee"),
  };
  const href = {
    shagnal: "/shagnal",
    shuumj: entries.shuumj.length ? "/medee?angilal=shuumj" : undefined,
    esee: entries.esee.length ? "/medee?angilal=esee" : "/ov#buteeluud",
  };
  return (
    <section aria-label="Хөтөлбөрүүд" className="wrap grid lg:grid-cols-3">
      {programs.map((p) => (
        <Column key={p.key} p={{ ...p, href: href[p.key], entries: entries[p.key] }} />
      ))}
    </section>
  );
}
