import { gradientNoise } from "./noise";

/** Draws the quad straight in clip space, at the far plane: it fills the viewport whatever the camera does. */
export const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

/** Three colours blended through domain-warped noise that drifts with uTime. */
export const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform float uScale;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying vec2 vUv;

  #include <common>
  #include <dithering_pars_fragment>
  ${gradientNoise}

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * uScale;
    float t = uTime * 0.05;

    vec2 warp = vec2(fractalNoise(p + vec2(t, -t)), fractalNoise(p + vec2(5.2 - t, 1.3 + t)));
    float low = fractalNoise(p * 1.4 + warp * 1.6 + t);
    float high = fractalNoise(p * 0.9 - warp * 1.2 - t + 7.0);

    vec3 color = mix(uColorA, uColorB, smoothstep(-0.1, 0.3, low));
    color = mix(color, uColorC, smoothstep(0.1, 0.45, high) * 0.8);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    #include <dithering_fragment>
  }
`;
