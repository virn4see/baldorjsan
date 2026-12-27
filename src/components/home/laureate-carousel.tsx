"use client";

import { useReducedMotion } from "@catbyte/kit";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/arrow";
import { Img } from "@/components/img";
import type { Year } from "@/lib/content-types";

/**
 * Every year of laureates on one line, newest first. A plain sideways scroller: swipe, trackpad,
 * arrow keys or the two buttons. Scrolling the page never moves it and never waits for it.
 */
export function LaureateCarousel({ years }: { years: Year[] }) {
  const newestFirst = [...years].reverse();
  const track = useRef<HTMLOListElement>(null);
  const [edge, setEdge] = useState<"start" | "middle" | "end">("start");
  const still = useReducedMotion();

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const read = () => setEdge(el.scrollLeft < 8 ? "start" : el.scrollLeft > el.scrollWidth - el.clientWidth - 8 ? "end" : "middle");
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      el.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  /** One screenful of whole cards. */
  const turn = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>("[data-card]")?.offsetWidth;
    if (!el || !card) return;
    const count = Math.max(1, Math.floor(el.clientWidth / card) - 1);
    el.scrollBy({ left: direction * count * card, behavior: still ? "auto" : "smooth" });
  };

  const button =
    "grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-card text-ink transition-[background-color,border-color,color,transform,opacity] duration-200 ease-(--ease-out) hover:border-accent hover:bg-accent hover:text-white active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4";

  return (
    <section data-band className="@container section-tight overflow-clip" aria-labelledby="laureates-h">
      <div className="wrap">
        {/* Heading and its sentence on one line, the controls at the end of it */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pb-7">
          <h2 id="laureates-h" className="text-section">
            Шагналтнууд
          </h2>
          <p className="max-w-[56ch] min-w-[16rem] flex-1 text-sm text-muted">
            “Монголын Пулитцер” хэмээгддэг, сэтгүүл зүйн салбарын тухайн жилийн өнгийг тодорхойлдог, хамгийн нэр хүндтэй, босго өндөртэй шагнал.
          </p>
          <div className="flex items-center gap-6 max-sm:w-full max-sm:justify-between lg:ml-auto">
            <Link href="/shagnal#shagnaltnuud" className="more">
              Бүх шагналтан <Arrow />
            </Link>
            <div className="flex gap-2">
              <button type="button" className={button} disabled={edge === "start"} aria-label="Өмнөх шагналтнууд" onClick={() => turn(-1)}>
                <Arrow dir="left" />
              </button>
              <button type="button" className={button} disabled={edge === "end"} aria-label="Дараагийн шагналтнууд" onClick={() => turn(1)}>
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 100cqw is this section without the scrollbar, so the first card lines up with .wrap */}
      <ol
        ref={track}
        data-lenis-prevent-horizontal
        tabIndex={0}
        aria-label="Он оны шагналтнууд, шинээс хуучин руу"
        className="flex snap-x snap-proximity overflow-x-auto overscroll-x-contain pt-1.5 pb-2 [--edge:max(var(--spacing-gutter),calc((100cqw-var(--container-site))/2+var(--spacing-gutter)))] [scroll-padding-inline:var(--edge)] [scrollbar-width:none] focus-visible:-outline-offset-2"
      >
        <li className="w-(--edge) shrink-0" aria-hidden="true" />
        {newestFirst.map((y) => (
          <li key={y.year} data-card className="group relative w-[15rem] shrink-0 snap-start border-t border-ink pt-5 pr-6 sm:w-[17.5rem] sm:pr-7">
            <span className="absolute -top-[5px] left-0 size-[9px] rounded-full bg-accent" aria-hidden="true" />
            <p className="tabular font-display text-[2.5rem] leading-none text-accent">{y.year}</p>
            <div className="mt-4 aspect-[3/2] overflow-hidden rounded-xl bg-line/40">
              <Img
                name={y.image}
                alt=""
                sizes="(min-width: 640px) 270px, 230px"
                className="size-full scale-[1.09] object-cover grayscale transition-[scale,filter] duration-500 ease-(--ease-out) group-hover:scale-[1.12] group-hover:grayscale-0"
              />
            </div>
            <p className="mt-4 text-xs text-muted">{y.note ? "Шилдэг төсөл" : "Тэргүүн байр"}</p>
            <h3 className="mt-1 text-[1.3rem] leading-tight">
              <Link href={y.first.article ? `/niitlel/${y.first.article}` : "/shagnal"} className="stretch no-underline transition-colors duration-200 group-hover:text-accent">
                {y.first.names}
              </Link>
            </h3>
            <p className="mt-1.5 text-sm">{y.first.outlet}</p>
            <p className="clamp-2 mt-1 text-sm text-muted">{y.first.works}</p>
          </li>
        ))}
        <li className="w-(--edge) shrink-0" aria-hidden="true" />
      </ol>
    </section>
  );
}
