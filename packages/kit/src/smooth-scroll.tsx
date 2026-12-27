"use client";

import Lenis, { type LenisOptions } from "lenis";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger } from "./gsap";
import { REDUCED_MOTION } from "./reduced-motion";

declare global {
  interface Window {
    /** The page's Lenis instance, for tooling. Absent while native scrolling is in use. */
    __lenis?: Lenis;
  }
}

let instance: Lenis | null = null;
const subscribers = new Set<() => void>();

function publish(next: Lenis | null) {
  instance = next;
  if (next) window.__lenis = next;
  else delete window.__lenis;
  for (const notify of subscribers) notify();
}

function subscribe(notify: () => void) {
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
  };
}

const getInstance = () => instance;
const getServerInstance = () => null;

/**
 * Starts Lenis on the window and returns its teardown. gsap.ticker drives it, ahead of GSAP's own
 * update, so one frame runs scroll, then tweens, then anything added to the ticker later (a Scene).
 */
function startLenis(options?: LenisOptions) {
  const lenis = new Lenis({ ...options, autoRaf: false });
  const raf = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(raf, false, true);
  gsap.ticker.lagSmoothing(0);
  publish(lenis);
  return () => {
    publish(null);
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

/**
 * Ends a scroll animation that is still running when the route changes. Left alone, Lenis would carry
 * it into the next page and override the scroll position Next.js has just set there.
 */
function SettleOnNavigation() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (!instance || instance.isStopped) return;
    instance.stop();
    instance.start();
  }, [pathname]);

  return null;
}

export type SmoothScrollProps = {
  children?: ReactNode;
  /** Lenis options, read once on mount. `autoRaf` is always off: gsap.ticker drives Lenis. */
  options?: LenisOptions;
};

/**
 * Smooth scrolling for the page: one Lenis instance on the window, driven by gsap.ticker and kept in
 * step with ScrollTrigger and with App Router navigations. Render it once, in the root layout. While
 * the visitor prefers reduced motion there is no Lenis instance at all and the page scrolls natively;
 * the preference is followed live.
 */
export function SmoothScroll({ children, options }: SmoothScrollProps) {
  const initialOptions = useRef(options);

  useEffect(() => {
    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = reducedMotion.matches ? undefined : startLenis(initialOptions.current);
    };
    sync();
    reducedMotion.addEventListener("change", sync);
    return () => {
      reducedMotion.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return (
    <>
      {children}
      {/* usePathname suspends while a route with unknown params is prerendered; keep that off the page. */}
      <Suspense fallback={null}>
        <SettleOnNavigation />
      </Suspense>
    </>
  );
}

/** The page's Lenis instance, or null before SmoothScroll mounts and while scrolling is native. */
export function useLenis() {
  return useSyncExternalStore(subscribe, getInstance, getServerInstance);
}
