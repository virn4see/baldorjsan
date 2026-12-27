"use client";

/**
 * GSAP for the whole app. Import `gsap`, `ScrollTrigger` and `useGSAP` from "@catbyte/kit", never from
 * "gsap" itself: the plugins are registered when this module is first evaluated, which happens once
 * per page load and outside React, so strict-mode double effects and App Router navigations can
 * neither repeat nor undo it. package.json lists this file under "sideEffects" so that bundlers keep
 * the registration even when only a re-export is used.
 */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };
