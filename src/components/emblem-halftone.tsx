"use client";

import { useReducedMotion } from "@catbyte/kit";
import { useEffect, useRef } from "react";
import { Emblem, EmblemRing, emblemViewBox } from "./emblem";
import { EMBLEM_OVAL as O, EMBLEM_PATH, EMBLEM_VIEWBOX as V } from "./emblem-path";
import { useTilt } from "./use-tilt";

type Dot = {
  /** home position */
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  /** print order, 0 to 1 */
  delay: number;
  /** position along the sweep, 0 to 1 */
  sweep: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const backOut = (v: number) => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2;

const PRINT_SECONDS = 1.3;
const SWEEP_EVERY_MS = 6500;

/** Samples the emblem on a 45° screen, the way newsprint does; darker areas get larger dots. */
function screen(w: number, h: number): Dot[] {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  const s = w / V.w;
  g.setTransform(s, 0, 0, s, -V.x * s, -V.y * s);
  g.beginPath();
  g.ellipse(O.cx, O.cy, O.rx, O.ry, 0, 0, Math.PI * 2);
  g.clip();
  g.fill(new Path2D(EMBLEM_PATH), "evenodd");
  const px = g.getImageData(0, 0, c.width, c.height).data;

  const coverage = (x: number, y: number, r: number) => {
    let sum = 0;
    let n = 0;
    const step = Math.max(1, r / 3);
    for (let yy = y - r; yy <= y + r; yy += step)
      for (let xx = x - r; xx <= x + r; xx += step) {
        n++;
        const ix = xx | 0;
        const iy = yy | 0;
        if (ix >= 0 && iy >= 0 && ix < c.width && iy < c.height) sum += px[(iy * c.width + ix) * 4 + 3];
      }
    return sum / (255 * n);
  };

  const pitch = Math.min(6, Math.max(3, w / 58));
  const reach = Math.hypot(w, h);
  const dots: Dot[] = [];
  for (let a = -reach; a < reach; a += pitch)
    for (let b = -reach; b < reach; b += pitch) {
      const x = (a - b) * Math.SQRT1_2 + w / 2;
      const y = (a + b) * Math.SQRT1_2 + h / 2;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const ink = coverage(x, y, 0.48 * pitch);
      if (ink < 0.05) continue;
      const u = x / w;
      const v = y / h;
      const shade = 0.55 + 0.45 * clamp01(Math.hypot(u - 0.08, v - 0.02) / 1.05);
      dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, r: (pitch / 2) * Math.sqrt(ink * shade) * 1.12, delay: (u + v) / 2, sweep: 0.65 * u + 0.35 * v });
    }
  return dots;
}

/** Prints the emblem dot by dot, then keeps it alive. Returns its teardown. */
function run(canvas: HTMLCanvasElement, host: HTMLElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let dots: Dot[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let ink = "";
  let raf = 0;
  let start = 0; // set when the emblem is first seen
  let last = 0;
  let visible = false;
  let sweep = -1; // -1: none running
  let ripple: { x: number; y: number; t: number } | null = null;
  const pointer = { x: 0, y: 0, on: false };

  const build = () => {
    // offsetWidth, not the bounding box: the tilt must not change the size
    w = canvas.offsetWidth;
    h = canvas.offsetHeight;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    dots = screen(w, h);
  };

  const frame = (now: number) => {
    const t = (now - start) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (sweep > -1 && (sweep += 0.85 * dt) > 1.2) sweep = -1;
    if (ripple && t - ripple.t > 1.1) ripple = null;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    ctx.beginPath();
    let moving = t < PRINT_SECONDS || sweep > -1 || !!ripple || pointer.on;
    const reach = Math.max(48, 0.22 * w);

    for (const d of dots) {
      let ax = (d.hx - d.x) * 0.16;
      let ay = (d.hy - d.y) * 0.16;
      if (pointer.on) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < reach) {
          const push = (1 - dist / reach) ** 2 * 9;
          ax += (dx / dist) * push;
          ay += (dy / dist) * push;
        }
      }
      if (ripple) {
        const age = t - ripple.t;
        const dx = d.hx - ripple.x;
        const dy = d.hy - ripple.y;
        const dist = Math.hypot(dx, dy) || 1;
        const off = Math.abs(dist - 420 * age);
        if (off < 26) {
          const push = (1 - off / 26) * 5 * (1 - age / 1.1);
          ax += (dx / dist) * push;
          ay += (dy / dist) * push;
        }
      }
      d.vx = (d.vx + ax) * 0.72;
      d.vy = (d.vy + ay) * 0.72;
      d.x += d.vx;
      d.y += d.vy;
      if (!moving && (Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02)) moving = true;

      let r = d.r * backOut(clamp01((t - 0.7 * d.delay) / 0.42));
      if (sweep > -1) {
        const off = Math.abs(d.sweep - sweep);
        if (off < 0.14) r *= 1 - 0.6 * (1 - off / 0.14);
      }
      if (r < 0.2) continue;
      ctx.moveTo(d.x + r, d.y);
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    // Nothing moves: stop drawing until something does.
    raf = moving && visible ? requestAnimationFrame(frame) : 0;
  };

  const wake = () => {
    if (raf || !start || !visible) return;
    last = performance.now();
    ink = getComputedStyle(host).color;
    raf = requestAnimationFrame(frame);
  };

  const place = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top, inside: e.clientX > b.left - 30 && e.clientX < b.right + 30 && e.clientY > b.top - 30 && e.clientY < b.bottom + 30 };
  };
  const move = (e: PointerEvent) => {
    if (!visible) return;
    const p = place(e);
    const was = pointer.on;
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.on = p.inside;
    if (p.inside || was) wake();
  };
  const leave = () => {
    pointer.on = false;
    wake();
  };
  const down = (e: PointerEvent) => {
    if (!visible) return;
    const p = place(e);
    if (!p.inside) return;
    ripple = { x: p.x, y: p.y, t: (performance.now() - start) / 1000 };
    wake();
  };
  const up = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") leave();
  };

  build();
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    if (!start) {
      start = performance.now();
      host.dataset.printed = "";
    }
    wake();
  });
  seen.observe(host);
  const resized = new ResizeObserver(() => {
    if (canvas.offsetWidth === w && canvas.offsetHeight === h) return;
    build();
    wake();
  });
  resized.observe(canvas);
  const timer = window.setInterval(() => {
    if (!visible || sweep > -1 || document.hidden) return;
    sweep = -0.15;
    // -0.15 is before the first dot; the loop only tests for values above -1
    wake();
  }, SWEEP_EVERY_MS);

  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", up, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(raf);
    window.clearInterval(timer);
    seen.disconnect();
    resized.disconnect();
    delete host.dataset.printed;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}

/**
 * The emblem as moving newsprint, from baldorjsan.vercel.app: it prints dot by dot when it is first
 * seen, turns towards the pointer, its dots part around the cursor and ripple on a press, and a band
 * of light crosses it every few seconds. It draws only while something moves and it is on screen.
 * Reduced motion, or no canvas: the plain drawing. Give it a width.
 */
export function EmblemHalftone({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  useTilt(plate);

  useEffect(() => {
    if (still || !canvas.current || !host.current) return;
    return run(canvas.current, host.current);
  }, [still]);

  return (
    <div ref={host} aria-hidden="true" className={`group/emblem [perspective:1000px] ${className}`}>
      <div ref={plate} className="relative">
        <svg viewBox={emblemViewBox} className="absolute inset-0 size-full overflow-visible">
          <EmblemRing />
        </svg>
        <Emblem className="relative block w-full group-data-printed/emblem:invisible" />
        <canvas ref={canvas} className="absolute inset-0 block size-full" />
      </div>
    </div>
  );
}
