/** Image shader: object-fit cover (top-anchored), hover ripple + zoom, velocity RGB split. */
export const IMAGE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uMouse;
uniform float uHover;
uniform float uVel;
uniform float uTime;
varying vec2 vUv;

vec2 cover(vec2 uv) {
  float rs = uRes.x / uRes.y;
  float ri = uImg.x / uImg.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  // anchor to the top edge like object-position: top
  vec2 o = vec2((1.0 - s.x) * 0.5, 1.0 - s.y);
  return uv * s + o;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;

  // bend with scroll velocity
  uv.y += sin(uv.x * 3.14159) * uVel * 0.025;

  // hover: gentle zoom toward the cursor + liquid ripple around it
  vec2 d = uv - uMouse;
  float dist = length(d * vec2(aspect, 1.0));
  uv -= d * 0.06 * uHover;
  float ring = sin(dist * 26.0 - uTime * 4.5) * smoothstep(0.55, 0.0, dist);
  uv += normalize(d + 1e-5) * ring * 0.006 * uHover;

  vec2 cuv = cover(clamp(uv, 0.0, 1.0));
  float split = 0.0025 * uHover + abs(uVel) * 0.012;
  float r = texture2D(uTex, cover(clamp(uv + vec2(split, 0.0), 0.0, 1.0))).r;
  vec4 base = texture2D(uTex, cuv);
  float b = texture2D(uTex, cover(clamp(uv - vec2(split, 0.0), 0.0, 1.0))).b;
  gl_FragColor = vec4(r, base.g, b, 1.0);
}
`;
