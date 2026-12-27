"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ScenePending } from "./ready";

/**
 * Turns a module whose default export renders a `Scene` into a component that loads on the client
 * only, in its own chunk. three.js then stays out of the page's first-load JavaScript and is never
 * evaluated during SSR or prerendering. Until the chunk arrives a server-rendered placeholder keeps
 * `window.__APP_READY` waiting for the scene. Call it at module scope of a client component:
 *
 *   const HeroScene = lazyScene(() => import("./hero-scene"));
 */
export function lazyScene<Props extends object>(load: () => Promise<{ default: ComponentType<Props> }>) {
  return dynamic(load, { ssr: false, loading: ScenePending });
}
