"use client";

import Link from "next/link";
import { useState } from "react";
import type { Year } from "@/lib/content-types";
import { Img } from "./img";

/** Year-by-year list; on wide screens a sticky photo follows the row under the pointer or focus. */
export function LaureateIndex({ years }: { years: Year[] }) {
  const rows = [...years].reverse();
  const [current, setCurrent] = useState(0);

  return (
    <div className="grid items-start gap-x-20 lg:grid-cols-[1fr_0.62fr]">
      <ol className="border-t border-line">
        {rows.map((y, i) => (
          <li key={y.year}>
            <Link
              href={y.first.article ? `/niitlel/${y.first.article}` : "/shagnal"}
              onPointerEnter={() => setCurrent(i)}
              onFocus={() => setCurrent(i)}
              data-on={current === i || undefined}
              className="group grid grid-cols-[4.2ch_minmax(0,1fr)_72px] items-baseline gap-x-4 wrap-break-word sm:gap-x-7 gap-y-2 border-b border-line py-5.5 no-underline lg:grid-cols-[5.2ch_1fr_1.25fr]"
            >
              <span className="tabular font-display text-xl text-muted transition-colors group-hover:text-accent group-data-on:text-accent">{y.year}</span>
              <span>
                <span className="block font-serif text-lg leading-tight font-medium">{y.first.names}</span>
                <span className="ui text-xs text-muted">
                  {y.first.outlet}
                  {y.note ? `, ${y.note.toLowerCase()}` : ""}
                </span>
              </span>
              <span className="clamp-2 col-start-2 text-sm text-muted lg:col-start-auto lg:[-webkit-line-clamp:3]">{y.first.works}</span>
              <span className="col-start-3 row-span-2 row-start-1 size-[72px] self-start overflow-hidden rounded-md bg-line/40 lg:hidden" aria-hidden="true">
                <Img name={y.image} alt="" sizes="72px" className="size-full object-cover" />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="sticky top-28 hidden lg:block" aria-hidden="true">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-line/40">
          {rows.map((y, i) => (
            <Img
              key={y.year}
              name={y.image}
              alt=""
              sizes="34vw"
              className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 ease-(--ease-out) ${current === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
            />
          ))}
        </div>
        <p className="ui mt-3 text-xs text-muted">
          {rows[current]?.year} оны Балдорж шагнал, {rows[current]?.edition} дахь удаа
        </p>
      </div>
    </div>
  );
}
