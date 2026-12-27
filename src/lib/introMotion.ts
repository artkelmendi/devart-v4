/**
 * The logo reveal, worked out once at build time as plain CSS (components/motion/Preloader.tsx puts
 * it in the page). The stage is empty; the full stop falls in, bounces across it, and each letter
 * of devart. springs up from the spot it hits; then it lands as the full stop and the knock runs
 * back through the word. It plays on the hero's own wordmark, so nothing has to be handed over.
 * CSS and not GSAP on purpose: it starts with the first paint, while the page's scripts are still
 * loading, and the dot runs on the compositor, so their work can't make it stutter.
 *
 * Real bounces: a hop that takes twice as long goes four times as high (height ∝ time²), so times
 * are all there is to tune.
 */
const UNIT = 100 / 868; // one unit of the wordmark's drawing, in cqw of its width
const REST = { x: 854.8 - 18, y: 856.5 - 636 }; // the full stop's middle
const R = 23.8;
const LETTERS = [103, 262.7, 402.7, 543.1, 684, 783.6].map((x) => x - 18); // where the dot hits each one

const START = 0.12; // the empty stage
const FALL = 0.42;
const HOPS = [0.38, 0.36, 0.345, 0.33, 0.31, 0.29]; // d→e, e→v, v→a, a→r, r→t, t→its place
const TOUCH = 0.05; // on the floor
const SETTLE = [0.16, 0.1];
const HIGH = "(26cqw + 24svh)"; // the first hop

const n = (v: number) => +v.toFixed(3);
const pct = (t: number, total: number) => `${n((t / total) * 100)}%`;
const at = (x: number) => `translateX(${n((x - REST.x) * UNIT)}cqw)`;
const up = (k: number) => `translateY(calc(${HIGH} * ${n(-k)}))`;
// gravity: exact quadratics, written as beziers
const RISE = "cubic-bezier(0.3333,0.6667,0.6667,1)";
const DROP = "cubic-bezier(0.3333,0,0.6667,0.3333)";

/** keyframes for a dot that falls onto the first of `spots` and hops through the rest */
function bounce(name: string, fall: number, spots: number[], hops: number[], from: number) {
  // it stays on the floor for a moment at every hit, which is when it is squashed; less after a small hop
  const hard = spots.map((_, i) => Math.min(1, (i ? hops[i - 1] : 0.4) / 0.3) ** 2);
  const down = spots.map((_, i) => (i < hops.length ? TOUCH * hard[i] : 0));
  const total = fall + [...hops, ...down].reduce((a, b) => a + b, 0);
  const x = [`0%{transform:${at(from)}}`];
  const y = [`0%{transform:translateY(-100svh);animation-timing-function:${DROP}}`];
  const s = ["0%{transform:scale(0.92,1.1)}"];
  const hits: number[] = [];
  let t = fall;
  spots.forEach((spot, i) => {
    const hop = hops[i];
    const [h, d] = [hard[i], down[i]];
    hits.push(t);
    x.push(`${pct(t + d / 2, total)}{transform:${at(spot)}}`);
    y.push(`${pct(t, total)}{transform:none}`);
    if (!hop) return;
    s.push(`${pct(t, total)}{transform:scale(${n(1 - 0.1 * h)},${n(1 + 0.13 * h)})}`);
    s.push(`${pct(t + d / 2, total)}{transform:scale(${n(1 + 0.32 * h)},${n(1 - 0.36 * h)})}`);
    y.push(`${pct(t + d, total)}{transform:none;animation-timing-function:${RISE}}`);
    y.push(`${pct(t + d + hop / 2, total)}{transform:${up((hop / HOPS[0]) ** 2)};animation-timing-function:${DROP}}`);
    s.push(`${pct(t + d, total)}{transform:scale(${n(1 - 0.1 * h)},${n(1 + 0.13 * h)})}`);
    s.push(`${pct(t + d + hop / 2, total)}{transform:none}`);
    t += d + hop;
  });
  s.push("to{transform:none}");
  const css = `@keyframes ${name}-x{${x.join("")}}@keyframes ${name}-y{${y.join("")}}@keyframes ${name}-s{${s.join("")}}`;
  return { css, total, hits: hits.map((v, i) => v + down[i] / 2) };
}

const full = bounce("intro", FALL, [...LETTERS, REST.x, REST.x, REST.x], [...HOPS, ...SETTLE], LETTERS[0] - 110);
const short = bounce("intro-short", 0.34, [REST.x, REST.x, REST.x], SETTLE, REST.x);
const LAND = START + full.hits[LETTERS.length];

const ball = (mode: string, name: string, total: number) =>
  ["x", "y", "s"].map((k) => `html[data-intro="${mode}"] [data-ball-${k}]{animation:${name}-${k} ${n(total)}s ${START}s ${k === "s" ? "ease-out" : "linear"} both}`).join("");

const letter = (mode: string, i: number, css: string) => `html[data-intro="${mode}"] [data-hero-wordmark] g:nth-child(${i + 1})>[data-rise]{animation:${css}}`;

export const INTRO_CSS = [
  full.css,
  short.css,
  // a letter shoots up past its height and settles, standing on the baseline all the while
  `@keyframes intro-rise{0%{transform:scale(1.14,0)}34%{transform:scale(0.95,1.13)}58%{transform:scale(1.02,0.955)}80%{transform:scale(0.995,1.012)}to{transform:none}}`,
  // the knock when the full stop lands
  `@keyframes intro-knock{0%,to{transform:none}30%{transform:scale(1.012,0.93)}65%{transform:scale(0.997,1.018)}}`,
  ball("full", "intro", full.total),
  ball("short", "intro-short", short.total),
  ...LETTERS.map((_, i) => letter("full", i, `intro-rise 0.68s ${n(START + full.hits[i])}s ease-out backwards,intro-knock 0.5s ${n(LAND + (5 - i) * 0.05)}s ease-out`)),
  ...LETTERS.map((_, i) => letter("short", i, `intro-rise 0.6s ${n(START + short.hits[0] + (5 - i) * 0.045)}s ease-out backwards`)),
].join("");

/**
 * The hero's copy comes in while the dot is still bouncing. It is CSS like the rest, so on a slow phone
 * it waits for neither the page's scripts nor the end of the logo: it is the page's largest text, what
 * Google times as LCP. On phones the dot bounces under the copy, so it can come at once; on wider
 * screens it waits until the dot has passed the headline.
 * The paragraph changes colour too: that makes the browser paint it as it fades, and a text is only
 * timed when it is painted (a fade of opacity alone is timed when it ends).
 */
const line = "0.9s cubic-bezier(0.16,1,0.3,1) both";
const copyIn = (mode: string, t: number) =>
  [
    ["[data-hero-line]", "intro-line", 0],
    ["span+span>[data-hero-line]", "intro-line", 0.09],
    ["[data-hero-fade]", "intro-fade", 0.5],
    ["[data-hero-copy] p[data-hero-fade]", "intro-read", 0.06],
    ["[data-hero-copy] div[data-hero-fade]", "intro-fade", 0.16],
  ]
    .map(([q, name, late]) => `html[data-intro="${mode}"] ${q}{animation:${name} ${line};animation-delay:${n(t + Number(late))}s}`)
    .join("");
export const COPY_CSS = [
  "@keyframes intro-line{from{transform:translateY(112%)}}@keyframes intro-fade{from{opacity:0;transform:translateY(22px)}}@keyframes intro-read{from{opacity:0;transform:translateY(22px);color:var(--color-mute)}}",
  copyIn("full", 0.35),
  copyIn("short", 0.2),
  `@media (min-width:48rem){${copyIn("full", 1.2)}}`,
].join("");

/** the dot's own size and place, in cqw of the wordmark's width */
export const BALL = {
  left: `${n((REST.x - R) * UNIT)}cqw`,
  top: `${n((REST.y - R) * UNIT)}cqw`,
  width: `${n(2 * R * UNIT)}cqw`,
};

/** when the ground may lift, in ms from the first paint: the full stop has landed (it goes on settling meanwhile) */
export const LANDED = { full: Math.round(LAND * 1000) + 120, short: Math.round((START + short.hits[0]) * 1000) + 260 };
