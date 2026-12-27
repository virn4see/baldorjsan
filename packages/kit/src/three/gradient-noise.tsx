"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Color, type ColorRepresentation, type ShaderMaterial } from "three";
import { fragmentShader, vertexShader } from "./shaders/gradient-noise";

export type GradientNoiseProps = {
  /** The three colours the noise blends between. */
  colors: [ColorRepresentation, ColorRepresentation, ColorRepresentation];
  /** Multiplier for how fast the pattern drifts; 0 freezes it. */
  speed?: number;
  /** Zoom of the pattern: higher values give smaller, busier shapes. */
  scale?: number;
};

/**
 * An animated gradient-noise backdrop: a ShaderMaterial on a quad that always fills the viewport and
 * draws behind everything else. It is also the reference for how shaders are written here: GLSL in
 * TypeScript modules under ./shaders, chunks shared by interpolation, three's own chunks for output
 * colour space and dithering, time accumulated from `delta`, and uniforms set as pierced props.
 */
export function GradientNoise({ colors, speed = 1, scale = 1 }: GradientNoiseProps) {
  const material = useRef<ShaderMaterial>(null);
  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uScale: { value: 1 },
    uColorA: { value: new Color() },
    uColorB: { value: new Color() },
    uColorC: { value: new Color() },
  }));

  useFrame((state, delta) => {
    const current = material.current?.uniforms;
    if (!current) return;
    current.uTime.value += delta * speed;
    current.uAspect.value = state.size.width / state.size.height;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      {/* Keyed by its source so that an edited shader is recompiled on hot reload. */}
      <shaderMaterial
        key={vertexShader + fragmentShader}
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        uniforms-uScale-value={scale}
        uniforms-uColorA-value={colors[0]}
        uniforms-uColorB-value={colors[1]}
        uniforms-uColorC-value={colors[2]}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
        dithering
      />
    </mesh>
  );
}
