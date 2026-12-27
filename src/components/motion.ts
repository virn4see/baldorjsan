"use client";

/**
 * SplitText for the app. The kit registers ScrollTrigger; SplitText is registered here, once per
 * page load, outside React. Use `splitLines` so every split gets the Mongolian-safe line mask.
 */
import { gsap } from "@catbyte/kit";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(SplitText);
}

/**
 * Lines rise out of a mask. `.line-mask` (globals.css) replaces SplitText's overflow clip with a
 * clip-path that leaves room for Й, Ё and descenders; travel is the line plus both margins.
 */
export function splitLines(target: Element, vars: gsap.TweenVars = {}) {
  return SplitText.create(target, {
    type: "lines",
    mask: "lines",
    linesClass: "line",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 100,
        y: "0.6em",
        duration: 1.1,
        stagger: 0.08,
        ease: "expo.out",
        ...vars,
      }),
  });
}

export { SplitText };
