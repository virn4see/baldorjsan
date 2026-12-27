"use client";

import { gsap, lazyScene, ScrollTrigger, useGSAP } from "@catbyte/kit";
import Link from "next/link";
import { useRef } from "react";
import { Img } from "@/components/img";
import { splitLines } from "@/components/motion";
import { site } from "@/data/site";

const HalftoneScene = lazyScene(() => import("./halftone-scene"));

/**
 * The opening: Ts. Baldorj's sentence about the craft on the ground colour, beside his portrait printed as
 * live newsprint halftone. Its ground slides under the header, which takes the ground colour here; the portrait
 * starts below it, so the logo and the links never sit on the dots. About two thirds of a screen tall.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useGSAP(
    () => {
      const html = document.documentElement;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => (progress.current = self.progress),
      });
      // The header is dark while any of the hero is still behind it. An observer, not a ScrollTrigger
      // toggle: it also fires after a jump (anchor link, restored scroll position).
      const io = new IntersectionObserver(([e]) => (html.dataset.hero = e.isIntersecting ? "on" : "off"), {
        rootMargin: "0px 0px -92% 0px",
      });
      if (root.current) io.observe(root.current);

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const quote = root.current?.querySelector("[data-quote]");
        if (quote) splitLines(quote, { delay: 0.15, duration: 1.3, stagger: 0.09 });
        gsap.from("[data-hero-fade]", { autoAlpha: 0, y: 16, duration: 0.8, ease: "power3.out", delay: 0.9, stagger: 0.08 });
        gsap.to("[data-hero-copy]", {
          yPercent: -18,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });

      return () => {
        io.disconnect();
        delete html.dataset.hero;
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-theme="ground"
      className="relative -mt-header flex flex-col overflow-clip bg-ground text-on-ground md:min-h-[clamp(32rem,68svh,44rem)]"
    >
      {/* Portrait: real image underneath, halftone canvas over it once drawn */}
      <div className="halftone relative mt-header h-[34svh] w-full md:absolute md:top-header md:right-0 md:bottom-0 md:mt-0 md:h-auto md:w-[56%]">
        <Img
          name="baldorj-look"
          alt="Ц.Балдорж, 2002 он"
          sizes="(min-width: 768px) 62vw, 100vw"
          eager
          archival
          className="absolute inset-0 size-full object-cover object-[60%_30%] opacity-70 [mix-blend-mode:var(--portrait-blend)]"
        />
        <HalftoneScene progress={progress} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-ground to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ground to-transparent md:hidden" />
      </div>

      <div data-hero-copy className="wrap relative flex flex-1 flex-col justify-end pt-6 pb-12 md:pt-[calc(var(--spacing-header)+2.5rem)] md:pb-16">
        <blockquote>
          <p
            data-quote
            className="max-w-[17em] font-display text-[clamp(1.5rem,1.15rem+1.25vw,2.25rem)] leading-[1.24] tracking-tight text-on-ground-strong italic md:max-w-[min(17em,46vw)]"
          >
            <span className="text-accent-soft">“</span>
            {site.quote}
            <span className="text-accent-soft">”</span>
          </p>
        </blockquote>
        {/* Who said it, on one line with the two actions; it wraps above them only where they do not fit */}
        <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5 md:max-w-[min(42rem,54vw)]">
          <p className="ui text-sm leading-snug text-on-ground-2">
            <strong className="block font-medium text-on-ground-strong">Ц.Балдорж</strong>
            <span className="block max-w-[13rem]">Соёлын гавьяат зүтгэлтэн, сэтгүүлч, зохиолч</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shagnal" className="btn">
              Балдорж шагналын тухай
            </Link>
            <Link href="/holboo-barih#ilgeekh" className="btn btn-ghost">
              Бүтээл илгээх
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
