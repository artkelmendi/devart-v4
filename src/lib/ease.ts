/**
 * Eased gradients. A plain two-stop gradient changes at one constant rate, so the eye sees an edge
 * where it starts and where it ends. These put a smoothstep curve between every pair of stops, so
 * fades start and finish softly. Use them for every scrim, mask and surface instead of writing
 * linear-gradient / radial-gradient by hand.
 *   easeGradient("linear", "to top", [["rgba(0,0,0,0.45)", "0%"], ["rgba(0,0,0,0)", "100%"]])
 */
type RGBA = [number, number, number, number];
export type Stop = readonly [color: string, at: string];

const STEPS = [0.14, 0.3, 0.5, 0.7, 0.86];
const smooth = (t: number) => t * t * (3 - 2 * t);

function parse(c: string): RGBA {
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const n = parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = c.match(/^rgba?\(([^)]+)\)$/i)?.[1].split(",").map(Number);
  if (!m || m.length < 3 || m.some(Number.isNaN)) throw new Error(`easeGradient: can't read "${c}"`);
  return [m[0], m[1], m[2], m[3] ?? 1];
}

const round = (n: number, d = 0) => Number(n.toFixed(d));

export function easeGradient(kind: "linear" | "radial", shape: string, stops: readonly Stop[]) {
  const out: string[] = [];
  stops.forEach(([color, at], i) => {
    out.push(`${color} ${at}`);
    const next = stops[i + 1];
    if (!next || next[0] === color) return;
    const a = parse(color);
    const b = parse(next[0]);
    for (const t of STEPS) {
      const k = smooth(t);
      const [r, g, bl, al] = a.map((v, c) => v + (b[c] - v) * k);
      out.push(`rgba(${round(r)},${round(g)},${round(bl)},${round(al, 3)}) calc(${at} + (${next[1]} - ${at}) * ${t})`);
    }
  });
  return `${kind}-gradient(${shape}, ${out.join(", ")})`;
}

/** A scrim: `color` ("r,g,b") at `alpha` on one side, gone on the other. */
export const scrim = (to: string, rgb: string, alpha: number) =>
  easeGradient("linear", to, [
    [`rgba(${rgb},${alpha})`, "0%"],
    [`rgba(${rgb},0)`, "100%"],
  ]);

/** The same curve on a canvas gradient: `rgb` from alpha `a0` at `from` to `a1` at `to` (0..1). */
export function easeStops(g: CanvasGradient, rgb: string, a0: number, a1: number, from = 0, to = 1) {
  g.addColorStop(from, `rgba(${rgb},${a0})`);
  for (const t of [0.25, 0.5, 0.75]) g.addColorStop(from + (to - from) * t, `rgba(${rgb},${a0 + (a1 - a0) * smooth(t)})`);
  g.addColorStop(to, `rgba(${rgb},${a1})`);
}
