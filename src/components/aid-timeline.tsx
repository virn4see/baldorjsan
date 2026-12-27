"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import { useRef } from "react";
import type { Event } from "@/lib/content-types";
import { Img } from "./img";

/** Charity work along a vertical timeline whose spine draws as you scroll. */
export function AidTimeline({ events }: { events: Event[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-spine]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-tl]", start: "top 70%", end: "bottom 65%", scrub: true } });
        for (const row of gsap.utils.toArray<HTMLElement>("[data-tl-row]")) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 78%" } });
          tl.from(row.querySelector("[data-tl-dot]"), { scale: 0, duration: 0.5, ease: "back.out(2.5)" });
          tl.from(row.querySelector("[data-tl-img]"), { clipPath: "inset(0 100% 0 0 round 10px)", duration: 1, ease: "expo.out" }, 0.05);
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section-y bg-card" aria-labelledby="aid-h">
      <div className="wrap">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 id="aid-h" className="text-2xl">
            Тусламж, дэмжлэг
          </h2>
          <p className="ui text-sm text-muted">{events[0]?.year}–{events.at(-1)?.year} он</p>
        </div>
        <ol data-tl className="relative">
          <span className="absolute top-3 bottom-3 left-[0.4375rem] w-px bg-line md:left-[calc(7ch+0.4375rem)]" aria-hidden="true" />
          <span data-spine className="absolute top-3 bottom-3 left-[0.4375rem] w-px origin-top bg-accent md:left-[calc(7ch+0.4375rem)]" aria-hidden="true" />
          {events.map((x) => (
            <li key={x.id} data-tl-row className="relative grid grid-cols-[1rem_1fr] gap-x-6 pb-12 last:pb-0 md:grid-cols-[7ch_1rem_1fr_15rem]">
              <span className="tabular font-display text-xl leading-none text-accent max-md:col-start-2 max-md:mb-2">{x.year}</span>
              <span data-tl-dot className="relative z-10 mt-1.5 size-3.5 rounded-full border-2 border-accent bg-card max-md:col-start-1 max-md:row-start-1" aria-hidden="true" />
              <div className="max-md:col-start-2">
                <h3 className="text-lg">{x.title}</h3>
                <p className="mt-1.5 max-w-[52ch] text-sm text-muted">{x.text}</p>
              </div>
              <div data-tl-img className="mt-4 aspect-[3/2] max-w-80 overflow-hidden rounded-[10px] bg-line/40 max-md:col-start-2 md:mt-0">
                <Img name={x.image} alt={x.title} sizes="(min-width: 768px) 240px, 70vw" className="size-full object-cover" />
              </div>
            </li>
          ))}
        </ol>
        <p className="todo mt-12">Тусламж бүрийн огноо, дэлгэрэнгүй мэдээллийг сангаас баталгаажуулж оруулна.</p>
      </div>
    </section>
  );
}
