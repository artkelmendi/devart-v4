"use client";

/**
 * Read colour tokens from CSS (src/app/globals.css @theme) so canvas and WebGL effects
 * follow the same palette as the markup. Change a colour in globals.css and the
 * signal lines, cursor, demos and shaders all pick it up.
 *   tokenRgb("--color-accent")      -> [0.83, 0.94, 0.35]  (0..1, for shaders)
 *   tokenRgba("--color-accent", .5) -> "rgba(212,240,90,0.5)"  (for canvas 2D)
 */

const cache = new Map<string, [number, number, number]>();

function parse(value: string): [number, number, number] | null {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split("").map((c) => c + c).join("") : hex[1];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

/** Forget the cached colours: the theme switch (lib/theme.ts) changes every token at once. */
export function clearPalette() {
  cache.clear();
}

/** A token as seen from one element, uncached: for a subtree that keeps its own colours
 *  (a `data-tone="dark"` card stays dark when the page is light). */
export function tokenAt(el: Element, name: string, alpha = 1, fallback = "#f5f1ea") {
  const rgb = parse(getComputedStyle(el).getPropertyValue(name)) ?? parse(fallback) ?? [245, 241, 234];
  return `rgba(${rgb.join(",")},${alpha})`;
}

/** 0..255 channels of a CSS custom property holding a colour. */
export function token255(name: string, fallback = "#f5f1ea"): [number, number, number] {
  const hit = cache.get(name);
  if (hit) return hit;
  const raw = typeof window === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue(name);
  const rgb = parse(raw) ?? parse(fallback) ?? [245, 241, 234];
  if (raw) cache.set(name, rgb);
  return rgb;
}

/** 0..1 channels, ready for a vec3 uniform. */
export function tokenRgb(name: string, fallback?: string): [number, number, number] {
  const [r, g, b] = token255(name, fallback);
  return [r / 255, g / 255, b / 255];
}

/** "r,g,b" for building rgba() strings in hot canvas loops. */
export function tokenChannels(name: string, fallback?: string) {
  return token255(name, fallback).join(",");
}

export function tokenRgba(name: string, alpha: number, fallback?: string) {
  return `rgba(${tokenChannels(name, fallback)},${alpha})`;
}
