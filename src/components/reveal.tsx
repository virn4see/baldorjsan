"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import { type ReactNode, useRef } from "react";

/**
 * Wraps a photograph: it opens from a clip as it scrolls into view and settles from a slight zoom.
 * Reduced motion: the image is simply there.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 82%", once: true } });
        tl.from(root.current, { clipPath: "inset(12% 8% 12% 8% round 12px)", duration: 1.2, ease: "expo.out" });
        tl.from(root.current?.querySelector("img") ?? [], { scale: 1.12, duration: 1.6, ease: "expo.out" }, 0);
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className={className} style={{ clipPath: "inset(0 0 0 0 round 12px)" }}>
      {children}
    </div>
  );
}
