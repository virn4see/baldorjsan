"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import Link from "next/link";
import { type ReactNode, useRef } from "react";
import { Arrow } from "@/components/arrow";
import type { AwardStats } from "@/lib/stats";

/** One finding: the heading says it in a sentence, the picture under it shows it. */
function Finding({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <article className="flex flex-col rounded-2xl bg-card p-6 sm:p-7">
      <h3 className="text-lg leading-snug">{title}</h3>
      <p className="mt-2 text-sm text-muted">{note}</p>
      <div className="mt-6">{children}</div>
    </article>
  );
}

/** Name, bar, number. One colour, so there is no legend to read. */
function Bars({ rows }: { rows: { label: string; count: number }[] }) {
  const max = Math.max(...rows.map((r) => r.count));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-3 text-sm leading-tight">
          <span>{r.label}</span>
          <span className="flex items-center gap-2.5">
            <span
              data-bar
              className="h-4 origin-left rounded-r-[4px] bg-bar"
              style={{ width: `calc((100% - 2rem) * ${r.count / max})` }}
              aria-hidden="true"
            />
            <span className="tabular font-medium">{r.count}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The award in numbers: four totals, then three findings in plain sentences. Nothing here needs a legend
 * or a press; the full list of works by year is the table on /shagnal.
 */
export function Numbers({ stats: s }: { stats: AwardStats }) {
  const totals = [
    { value: s.rounds, suffix: "", label: s.everyYear ? "жил дараалан шагнал олгосон" : "удаа шагнал олгосон" },
    { value: s.honored, suffix: "", label: "бүтээл шагнагдсан" },
    { value: s.outlets, suffix: "", label: "хэвлэлийн байгууллага шагнал хүртсэн" },
    { value: 30, suffix: " сая ₮", label: "сэтгүүлчийн төслийн тэтгэлэг, 2020 онд" },
  ];
  // The headings state a finding, so each falls back to a neutral one if new award years ever change it.
  const count = (m: string) => s.media.find((x) => x.media === m)?.count ?? 0;
  const paperTv = count("paper") + count("tv");
  const paperTvLead = Math.min(count("paper"), count("tv")) >= Math.max(count("online"), count("magazine"));
  const [top, next] = s.topOutlets;
  const unuudurLeads = top?.label === "Өнөөдөр" && top.count > (next?.count ?? 0);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        for (const el of gsap.utils.toArray<HTMLElement>("[data-count]")) {
          const obj = { v: 0 };
          gsap.to(obj, {
            v: Number(el.dataset.count),
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate: () => (el.textContent = String(Math.round(obj.v))),
          });
        }
        gsap.from("[data-bar]", {
          scaleX: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.04,
          scrollTrigger: { trigger: "[data-bar]", start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section-tight" aria-labelledby="numbers-h">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-7">
          <h2 id="numbers-h" className="text-section">
            {s.rounds === 12 ? "Арван хоёр" : s.rounds} {s.everyYear ? "жилийн" : "удаагийн"} шагнал, тоогоор
          </h2>
          <Link href="/shagnal#dun" className="more">
            Шагнагдсан бүх бүтээл <Arrow />
          </Link>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-7 lg:grid-cols-4">
          {totals.map((t) => (
            <div key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2.5 max-w-[24ch] text-sm text-muted">{t.label}</dt>
              <dd className="tabular font-display text-[clamp(2rem,1.6rem+1.3vw,2.75rem)] leading-none tracking-tighter">
                <span data-count={t.value}>{t.value}</span>
                <span className="text-lg text-accent">{t.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <Finding title={paperTvLead ? "Сонин, телевизийн бүтээл хамгийн олон шагнагдсан" : "Шагнагдсан бүтээл, хэвлэлийн төрлөөр"} note={`${s.honored} бүтээлийн ${paperTv} нь сонин, телевизийнх.`}>
            <Bars rows={s.media} />
          </Finding>
          <Finding title={unuudurLeads ? "“Өнөөдөр” сонин хамгийн олон удаа шагнагдсан" : "Хамгийн олон удаа шагнагдсан хэвлэл"} note="Хоёр ба түүнээс олон бүтээл нь шагнагдсан хэвлэлүүд.">
            <Bars rows={s.topOutlets} />
          </Finding>
          {/* From the 2016 interview; which five is not recorded */}
          <Finding
            title="Байгаль орчны сэдэв тэргүүн байрыг олонтаа авсан"
            note={
              <>
                Эхний 8 тэргүүн байрын 5 нь байгаль орчны тухай бүтээл байв.{" "}
                <Link href="/niitlel/36" className="underline hover:text-ink">
                  Эх сурвалж: 2016 оны ярилцлага
                </Link>
              </>
            }
          >
            <p className="tabular font-display text-[2.75rem] leading-none tracking-tighter">
              5<span className="text-muted">/8</span>
            </p>
            <span className="mt-4 flex gap-1" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} data-bar className={`h-4 flex-1 origin-left rounded-[3px] ${i < 5 ? "bg-bar" : "bg-bar-2/45"}`} />
              ))}
            </span>
          </Finding>
        </div>
      </div>
    </section>
  );
}
