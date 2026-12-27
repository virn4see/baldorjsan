"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import { useRef } from "react";

/** Thin magenta bar under the header that fills as the article is read. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.to(bar.current, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
    });
  });
  return <div ref={bar} aria-hidden="true" className="fixed inset-x-0 top-header z-40 h-0.5 origin-left scale-x-0 bg-accent" />;
}
