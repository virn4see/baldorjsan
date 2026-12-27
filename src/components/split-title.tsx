"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import { type ReactNode, useRef } from "react";
import { splitLines } from "./motion";

/** A page title whose lines rise out of a Mongolian-safe mask on load. */
export function SplitTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        if (ref.current) splitLines(ref.current, { delay: 0.05 });
      });
    },
    { scope: ref },
  );
  return (
    <h1 ref={ref} className={className}>
      {children}
    </h1>
  );
}
