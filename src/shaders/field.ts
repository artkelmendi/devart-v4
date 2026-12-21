/**
 * "Signal field": a domain-warped noise field drawn as a signal-strength contour map.
 * Contour lines bend around the cursor; colours come in as uniforms (uA ground, uB field, uC signal).
 */
export const FIELD_FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float t = uTime * 0.06;

  vec2 q = vec2(fbm(p * 1.3 + vec2(t, -t)), fbm(p * 1.3 + vec2(-t * 0.7, t) + 4.1));
  float md = length(p - m);
  // the cursor acts like a transmitter: it lifts the field around it
  float lift = uHover * 0.35 * exp(-md * md * 7.0);
  float f = fbm(p * 1.6 + q * 1.8 + vec2(t * 0.5, 0.0)) + lift;

  // a light ground (the paper theme) gets quieter fields, firmer lines and less vignette
  float paper = step(0.5, dot(uA, vec3(0.299, 0.587, 0.114)));

  // base colouring
  vec3 col = mix(uA, uB, smoothstep(0.28, 0.78, f));
  col = mix(col, uC, smoothstep(0.62, 1.0, f) * mix(0.55, 0.3, paper));

  // contour lines (iso-lines of signal strength), mixed toward the signal colour so they show
  // on paper too (on ink this is the same as adding it)
  float bands = f * 18.0;
  float e = abs(fract(bands + 0.5) - 0.5); // 0 on an iso-line
  float line = 1.0 - smoothstep(0.0, 0.07, e);
  col = mix(col, uC, line * mix(0.22, 0.5, paper) * smoothstep(0.25, 0.75, f));

  // cursor glow
  col = mix(col, uC, 0.18 * uHover * exp(-md * md * 9.0));

  // vignette
  col *= 1.0 - mix(0.35, 0.08, paper) * pow(length(uv - 0.5) * 1.2, 2.0);

  // grain
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.028;

  // last, so nothing is left of the field at its top and bottom edges: it eases into the page
  // instead of ending in a seam
  col = mix(uA, col, smoothstep(0.0, 0.38, uv.y) * smoothstep(0.0, 0.3, 1.0 - uv.y));
  gl_FragColor = vec4(col, 1.0);
}
`;
