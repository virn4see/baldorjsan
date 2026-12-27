"use client";

import { type CSSProperties, useEffect } from "react";

declare global {
  interface Window {
    /** True once fonts are loaded and every displayed Scene on the page has drawn its first frame. */
    __APP_READY?: boolean;
  }
}

/** Where a Scene is in its life. Its host element carries the value in `data-scene`. */
export type SceneStatus = "pending" | "ready" | "lost" | "failed";

const SETTLED_EVENT = "catbyte:scene-settled";
const PENDING_SELECTOR = '[data-scene="pending"]';

/** The attribute AppReady looks for; spread it onto a Scene's host element. */
export const sceneMarker = (status: SceneStatus) => ({ "data-scene": status });

/** Tells AppReady that a Scene has left the "pending" state. */
export function announceSceneSettled() {
  window.dispatchEvent(new Event(SETTLED_EVENT));
}

/** Takes no room and is out of the flow, but has a box, so that `isDisplayed` can tell where it stands. */
const PLACEHOLDER: CSSProperties = { position: "absolute", width: 0, height: 0 };

/**
 * Stands in for a Scene whose code has not loaded yet. It is part of the server-rendered HTML, so the
 * page declares its scene before any script runs and readiness cannot be reported too early.
 */
export function ScenePending() {
  return <div {...sceneMarker("pending")} style={PLACEHOLDER} aria-hidden />;
}

/** False inside display: none (a closed overlay, a route hidden after navigation): nothing can be drawn there. */
const isDisplayed = (element: Element) => element.getClientRects().length > 0;

/**
 * The readiness contract. Sets `window.__APP_READY = true` once `document.fonts.ready` has resolved
 * and no displayed element is marked `data-scene="pending"`, that is when every Scene that can draw
 * has drawn its first frame or given up ("failed"). A Scene inside display: none has no size to draw
 * into; it stays "pending" until it is shown and does not hold the flag back. The flag is set once
 * per document load and never cleared. Render it once, in the root layout.
 */
export function AppReady() {
  useEffect(() => {
    let mounted = true;
    const settle = () => {
      if (!mounted || [...document.querySelectorAll(PENDING_SELECTOR)].some(isDisplayed)) return;
      window.removeEventListener(SETTLED_EVENT, settle);
      window.__APP_READY = true;
    };
    void document.fonts.ready.then(() => {
      if (!mounted) return;
      window.addEventListener(SETTLED_EVENT, settle);
      settle();
    });
    return () => {
      mounted = false;
      window.removeEventListener(SETTLED_EVENT, settle);
    };
  }, []);

  return null;
}
