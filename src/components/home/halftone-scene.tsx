"use client";

import { useReducedMotion } from "@catbyte/kit";
import { Scene } from "@catbyte/kit/three";
import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useRef, useState } from "react";
import { Color, type ShaderMaterial, SRGBColorSpace, type Texture, Vector2 } from "three";

const PHOTO = "/img/baldorj-look.webp";

/**
 * Newsprint halftone: the portrait is printed as a rotated grid of dots whose size follows the
 * photo's brightness, with a second colour screen slightly out of register. The colours are the
 * site's: light dots on a dark ground, or dark dots on a light one (then the photo is inverted).
 * Near the pointer the dots open up into the real photograph, like a reader's loupe.
 * One texture tap per screen: about 2 ms on an iPhone 11 (docs/research device budget).
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uRes;        // canvas size in px
  uniform float uImgAspect; // photo width / height
  uniform float uCell;      // dot pitch in px
  uniform float uReveal;    // dot gain, 1 = full
  uniform float uScroll;    // 0 -> 1 as the hero leaves
  uniform vec2 uMouse;      // px, origin bottom-left
  uniform float uLens;      // 0 -> 1 pointer presence
  uniform float uTime;
  uniform vec3 uGround;
  uniform vec3 uDot;
  uniform vec3 uDot2;
  uniform float uInvert;    // 1 = dark dots on a light ground
  varying vec2 vUv;

  // cover-fit, focused slightly right of centre where the face is
  vec2 coverUv(vec2 uv) {
    float canvasAspect = uRes.x / uRes.y;
    vec2 scale = canvasAspect > uImgAspect
      ? vec2(1.0, uImgAspect / canvasAspect)
      : vec2(canvasAspect / uImgAspect, 1.0);
    vec2 focus = vec2(0.58, 0.62);
    return (uv - focus) * scale + focus;
  }

  float luma(vec2 uv) {
    vec3 c = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(l, 1.0 - l, uInvert);
  }

  // coverage of one halftone screen at angle a; returns 0..1 ink
  float screen(vec2 px, float a, float cell, float gain) {
    mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
    vec2 p = r * px;
    vec2 cellId = floor(p / cell);
    vec2 centre = (cellId + 0.5) * cell;
    vec2 sampleUv = coverUv((transpose(r) * centre) / uRes);
    float l = luma(sampleUv);
    l = smoothstep(0.08, 0.92, l) * 0.66; // cap: the ground always shows between dots
    float radius = sqrt(l) * cell * 0.62 * gain;
    float d = length(p - centre);
    return 1.0 - smoothstep(radius - 0.9, radius + 0.9, d);
  }

  void main() {
    vec2 px = vUv * uRes;
    float cell = uCell * (1.0 + uScroll * 1.6);
    float breathe = 1.0 + 0.04 * sin(uTime * 0.6);
    float gain = uReveal * breathe;

    float main = screen(px, 0.785398, cell, gain);
    float accent = screen(px + vec2(1.6, -1.2), 0.261799, cell * 1.35, gain * 0.62);

    vec3 col = uGround;
    col = mix(col, uDot2, accent * 0.55);
    col = mix(col, uDot, main);

    // loupe: the real photograph, toned, inside a soft circle around the pointer
    float lensR = min(uRes.x, uRes.y) * 0.17;
    float lens = (1.0 - smoothstep(lensR * 0.75, lensR, distance(px, uMouse))) * uLens * uReveal;
    float l = luma(coverUv(vUv));
    vec3 photo = mix(uGround, uDot, l);
    col = mix(col, photo, lens);

    // fade into the ground: left (quote), top (navigation), bottom
    float edge = smoothstep(0.0, 0.42, vUv.x)
      * (1.0 - 0.9 * smoothstep(0.8, 1.0, vUv.y))
      * smoothstep(0.0, 0.14, vUv.y);
    col = mix(uGround, col, edge);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

type Props = {
  /** 0 at the top of the page, 1 once the hero has scrolled away. */
  progress: RefObject<number>;
};

type Inks = { ground: Color; dot: Color; dot2: Color };

/** The site's inks, read from CSS. Color reads hex as sRGB and stores it linear, as the shader expects. */
function readInks(): Inks {
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => new Color(css.getPropertyValue(name).trim());
  return { ground: color("--color-ground"), dot: color("--halftone-dot"), dot2: color("--halftone-dot-2") };
}

const lightness = (c: Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

function Halftone({ progress, still, inks }: Props & { still: boolean; inks: RefObject<Inks | null> }) {
  const map = useTexture(PHOTO, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: -9999, y: -9999, on: 0 });
  const host = useThree((s) => s.gl.domElement);
  const dpr = useThree((s) => s.viewport.dpr);
  const [uniforms] = useState(() => ({
    uMap: { value: null as Texture | null },
    uRes: { value: new Vector2(1, 1) },
    uImgAspect: { value: 1 },
    uCell: { value: 9 },
    uReveal: { value: 1 },
    uScroll: { value: 0 },
    uMouse: { value: new Vector2(-9999, -9999) },
    uLens: { value: 0 },
    uTime: { value: 0 },
    uGround: { value: new Color("#13254a") },
    uDot: { value: new Color("#eef1f7") },
    uDot2: { value: new Color("#c2246c") },
    uInvert: { value: 0 },
  }));

  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.current = { x: (e.clientX - r.left) * dpr, y: (r.bottom - e.clientY) * dpr, on: 1 };
    };
    const leave = () => {
      pointer.current = { ...pointer.current, on: 0 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [still, host, dpr]);

  useFrame((state, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    if (inks.current) {
      const { ground, dot, dot2 } = inks.current;
      u.uGround.value.copy(ground);
      u.uDot.value.copy(dot);
      u.uDot2.value.copy(dot2);
      u.uInvert.value = lightness(dot) < lightness(ground) ? 1 : 0;
    }
    const img = map.image as { width: number; height: number } | undefined;
    if (img) u.uImgAspect.value = img.width / img.height;
    const ratio = state.viewport.dpr;
    u.uRes.value.set(state.size.width * ratio, state.size.height * ratio);
    // pitch in device px: about 9 css px on desktop, a little finer on phones
    u.uCell.value = (state.size.width < 700 ? 7 : 9) * ratio;
    u.uScroll.value = still ? 0 : progress.current;
    u.uTime.value = still ? 0 : state.clock.elapsedTime;
    const p = pointer.current;
    const mouse = u.uMouse.value as Vector2;
    const follow = u.uLens.value < 0.02 ? 1 : 1 - Math.exp(-delta * 8);
    mouse.x += (p.x - mouse.x) * follow;
    mouse.y += (p.y - mouse.y) * follow;
    u.uLens.value += ((still ? 0 : p.on) - u.uLens.value) * (1 - Math.exp(-delta * 4));
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      {/* Keyed by its source so that an edited shader is recompiled on hot reload. */}
      <shaderMaterial
        key={vertex + fragment}
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        uniforms-uMap-value={map}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function HalftoneScene({ progress }: Props) {
  const still = useReducedMotion();
  const inks = useRef<Inks | null>(null);
  // Runs again when a kept-alive route is shown.
  useEffect(() => {
    inks.current = readInks();
  }, []);
  return (
    <Scene className="absolute inset-0" dpr={[1, 1.5]} gl={{ antialias: false }}>
      <Halftone progress={progress} still={still} inks={inks} />
    </Scene>
  );
}
