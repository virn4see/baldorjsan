"use client";

import { Canvas, type CanvasProps, type RootState, useThree } from "@react-three/fiber";
import {
  Component,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  Suspense,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { WebGLRendererParameters } from "three";
import { gsap } from "../gsap";
import { announceSceneSettled, sceneMarker, type SceneStatus } from "../ready";

/** How far outside the viewport a Scene keeps rendering, so that it is already moving when it scrolls in. */
const VIEWPORT_MARGIN = "25%";

/** Longest step one frame may advance the scene by, in ms: a stalled page must not become one huge delta. */
const MAX_FRAME_MS = 100;

function subscribeToVisibility(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

const isTabVisible = () => !document.hidden;
const assumeTabVisible = () => true;

/** A Scene's status, and the canvas it belongs to: every rebuild after a restored context is a new generation. */
type Life = { status: SceneStatus; generation: number };

type LifeEvent = { type: "drawn" | "lost" | "restored"; generation: number } | { type: "failed" };

/**
 * Events carry the generation of the canvas they come from, and those of a replaced canvas are
 * ignored: disposing the old renderer loses its context too, long after the new canvas has started.
 */
function live(life: Life, event: LifeEvent): Life {
  if (life.status === "failed") return life;
  if (event.type === "failed") return { ...life, status: "failed" };
  if (event.generation !== life.generation) return life;
  if (event.type === "drawn") return life.status === "pending" ? { ...life, status: "ready" } : life;
  if (event.type === "lost") return life.status === "lost" ? life : { ...life, status: "lost" };
  return life.status === "lost" ? { status: "pending", generation: life.generation + 1 } : life;
}

/** Canvases whose context is already followed; R3F may report the same canvas as created more than once. */
const followed = new WeakSet<EventTarget>();

/**
 * Reports loss and restoration of a canvas's WebGL context. The listeners stay for the life of the
 * canvas element on purpose. Listeners added in an effect are disconnected while the route is hidden
 * (React Activity keeps a route mounted after navigation), and a context lost during that time would
 * go unnoticed: the route would come back with a dead canvas, or with a scene that throws.
 */
function followContext(canvas: EventTarget, generation: number, report: (event: LifeEvent) => void) {
  if (followed.has(canvas)) return;
  followed.add(canvas);
  canvas.addEventListener("webglcontextlost", (event) => {
    // Without this the browser never restores the context.
    event.preventDefault();
    report({ type: "lost", generation });
  });
  canvas.addEventListener("webglcontextrestored", () => report({ type: "restored", generation }));
}

type FrameLoopProps = {
  running: boolean;
  onFirstFrame: () => void;
};

/**
 * Runs inside the Canvas. Advances R3F from gsap.ticker while `running`, feeding it a clock that only
 * counts rendered time, and reports the first drawn frame.
 */
function FrameLoop({ running, onFirstFrame }: FrameLoopProps) {
  const advance = useThree((state) => state.advance);
  const elapsed = useRef(0);
  const drawn = useRef(false);
  const firstFrame = useEffectEvent(onFirstFrame);

  useEffect(() => {
    if (!running) return;
    const tick = (_time: number, deltaTime: number) => {
      elapsed.current += Math.min(deltaTime, MAX_FRAME_MS) / 1000;
      advance(elapsed.current);
      if (drawn.current) return;
      drawn.current = true;
      firstFrame();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [running, advance]);

  return null;
}

type SceneBoundaryProps = { children: ReactNode; onError: () => void };

/** Catches a failed WebGL context or an error thrown by the scene, so that the page around it survives. */
class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export type SceneProps = Omit<CanvasProps, keyof HTMLAttributes<HTMLDivElement> | "ref" | "frameloop" | "fallback" | "gl"> & {
  children?: ReactNode;
  /** Sizes and positions the host element; the canvas fills it. */
  className?: string;
  style?: CSSProperties;
  /** Options for the WebGLRenderer that R3F creates. */
  gl?: Omit<WebGLRendererParameters, "canvas">;
  /** Shown in place of the canvas when WebGL is unavailable or the scene throws. */
  fallback?: ReactNode;
  /** Called when the first frame has been drawn, and again after a lost WebGL context is rebuilt. */
  onReady?: () => void;
};

/**
 * The R3F Canvas with the studio's defaults. Load the module that renders it through `lazyScene`.
 *
 * - dpr is clamped to [1, 2] and the GPU is asked for with powerPreference "high-performance".
 * - Scene owns the frame loop: R3F runs with frameloop "never" and is advanced from gsap.ticker, after
 *   Lenis and the tweens of the same frame. It renders only while the host is in or near the viewport
 *   and the tab is visible. `state.clock.elapsedTime` and `delta` count rendered time only, so a pause
 *   never shows up as a jump.
 * - The first frame is drawn as soon as the children have loaded (they sit in a Suspense boundary),
 *   even when the host is off screen. The host then switches from data-scene="pending" to "ready",
 *   which is what `window.__APP_READY` waits for. A host that is not displayed (inside display: none)
 *   has no size to draw into and stays "pending" until it is shown.
 * - A lost WebGL context unmounts the children and leaves an empty canvas (data-scene="lost"); when
 *   the browser restores the context the canvas and the scene are built again from scratch. This
 *   also holds for a context that is lost while the route is hidden after a navigation. If WebGL is
 *   unavailable or the scene throws, `fallback` is rendered and the host is marked data-scene="failed".
 */
export function Scene({ children, className, style, gl, fallback = null, onReady, onCreated, dpr = [1, 2], ...canvasProps }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const [{ status, generation }, report] = useReducer(live, { status: "pending", generation: 0 });
  const [inView, setInView] = useState(true);
  const tabVisible = useSyncExternalStore(subscribeToVisibility, isTabVisible, assumeTabVisible);
  const ready = useEffectEvent(() => onReady?.());
  /** The generation `onReady` was last called for: an effect also runs again when a hidden route is shown. */
  const readyFor = useRef(-1);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { rootMargin: VIEWPORT_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (status === "pending") return;
    announceSceneSettled();
    if (status !== "ready" || readyFor.current === generation) return;
    readyFor.current = generation;
    ready();
  }, [status, generation]);

  const created = (state: RootState) => {
    followContext(state.gl.domElement, generation, report);
    onCreated?.(state);
  };

  return (
    <div ref={host} className={className} style={style} {...sceneMarker(status)}>
      {status === "failed" ? (
        fallback
      ) : (
        <SceneBoundary onError={() => report({ type: "failed" })}>
          <Canvas
            key={generation}
            frameloop="never"
            dpr={dpr}
            gl={{ powerPreference: "high-performance", ...gl }}
            {...canvasProps}
            onCreated={created}
          >
            {/* Nothing of the scene may run on a dead context (a postprocessing pass throws there). */}
            {status === "lost" ? null : (
              <Suspense fallback={null}>
                {children}
                <FrameLoop running={tabVisible && (inView || status === "pending")} onFirstFrame={() => report({ type: "drawn", generation })} />
              </Suspense>
            )}
          </Canvas>
        </SceneBoundary>
      )}
    </div>
  );
}
