"use client";

import { useSyncExternalStore } from "react";

/** The media query behind every reduced-motion decision in the kit. */
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const assumeMotion = () => false;

/**
 * True while the visitor prefers reduced motion. It follows the preference live, and is false while
 * the server renders and during hydration. Use it for motion that GSAP does not drive (a WebGL
 * scene, a video, a CSS class). GSAP animations go into `gsap.matchMedia()` instead, which also
 * reverts them when the preference changes.
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, assumeMotion);
}
