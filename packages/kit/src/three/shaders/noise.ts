/**
 * GLSL chunk: 2D gradient (Perlin-style) noise in [-1, 1] and a four-octave fractal sum of it.
 * Interpolate it into a shader string: `${gradientNoise}`.
 */
export const gradientNoise = /* glsl */ `
  vec2 noiseGradient(vec2 cell) {
    cell = vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(cell) * 43758.5453123);
  }

  float gradientNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(dot(noiseGradient(cell), f), dot(noiseGradient(cell + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
      mix(dot(noiseGradient(cell + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(noiseGradient(cell + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fractalNoise(vec2 p) {
    float sum = 0.0;
    float amplitude = 0.5;
    for (int octave = 0; octave < 4; octave++) {
      sum += amplitude * gradientNoise(p);
      p = p * 2.0 + 19.7;
      amplitude *= 0.5;
    }
    return sum;
  }
`;
