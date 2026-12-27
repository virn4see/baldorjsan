"use client";

import { gsap, useGSAP } from "@catbyte/kit";
import type { RefObject } from "react";

/** Turns an element a few degrees towards the pointer, wherever that is on the page. Mouse only. */
export function useTilt(ref: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    gsap.matchMedia().add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const el = ref.current;
      if (!el) return;
      const turnX = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power3.out" });
      const turnY = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        turnY((e.clientX / window.innerWidth - 0.5) * 14);
        turnX((e.clientY / window.innerHeight - 0.5) * -10);
      };
      const rest = () => {
        turnX(0);
        turnY(0);
      };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", rest);
      return () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", rest);
      };
    });
  });
}
