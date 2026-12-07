"use client";

import { clearPalette } from "./palette";
import { prefersReducedMotion } from "./gsap";

/**
 * Dark (the studio's own look, the default) or light ("paper"). The theme is one attribute,
 * <html data-theme="light">; globals.css gives every colour token its daylight value under it.
 * The visitor's choice is kept in localStorage and put back before the first paint (THEME_SCRIPT).
 */
export type Theme = "dark" | "light";

const KEY = "devart:theme";
const GROUND: Record<Theme, string> = { dark: "#0d0c0c", light: "#f2eee6" };

/** Inline in <head> (layout.tsx), so a light visitor never sees the page flash dark first. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export const theme = (): Theme =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? "light" : "dark";

type Listener = (t: Theme) => void;
const listeners = new Set<Listener>();

/** Canvases and anything else that caches a colour listen here and redraw. */
export function onTheme(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** The browser's own bar (mobile) follows the ground. */
export function syncThemeColor(t = theme()) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", GROUND[t]);
}

export function setTheme(t: Theme) {
  const root = document.documentElement;
  if (t === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  try {
    localStorage.setItem(KEY, t);
  } catch {}
  syncThemeColor(t);
  clearPalette();
  listeners.forEach((fn) => fn(t));
}

type ViewTransition = { ready: Promise<void>; finished: Promise<void> };
type VTDocument = Document & { startViewTransition?: (update: () => void) => ViewTransition };

// eased in and out, so the circle is seen travelling from the switch rather than flashing over
const DURATION = 1000;
const EASE = "cubic-bezier(0.55, 0, 0.15, 1)";

/**
 * Switch with motion: the new theme opens as a circle from (x, y), the point that was pressed,
 * with a thin signal-coloured ring riding its edge (the same gesture as the way into /plans).
 * Uses the View Transitions API: the old page is a still snapshot, the new one stays live, so the
 * canvases are already redrawing in the new colours as it opens. Without the API, or with reduced
 * motion, the theme simply changes.
 */
export function switchTheme(x: number, y: number) {
  const next: Theme = theme() === "light" ? "dark" : "light";
  const doc = document as VTDocument;
  if (prefersReducedMotion() || typeof doc.startViewTransition !== "function") {
    setTheme(next);
    return;
  }
  const root = document.documentElement;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const r = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + 4;

  // the ring belongs to the new page, so it shows inside the opening circle, just behind its edge
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:0;height:0;box-sizing:border-box;translate:-50% -50%;border-radius:50%;border:2px solid var(--color-accent);pointer-events:none;z-index:2147483647;`;

  root.dataset.switching = "";
  const vt = doc.startViewTransition(() => {
    setTheme(next);
    document.body.appendChild(ring);
  });
  vt.ready
    .then(() => {
      const timing = { duration: DURATION, easing: EASE, fill: "both" as const };
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { ...timing, pseudoElement: "::view-transition-new(root)" },
      );
      // same clock and easing as the circle, a few px inside it; fades once it's mostly off screen
      const d = `${2 * (r - 3)}px`;
      ring.animate({ width: ["0px", d], height: ["0px", d], opacity: [1, 1, 0] }, timing);
    })
    .catch(() => {});
  vt.finished.finally(() => {
    ring.remove();
    delete root.dataset.switching;
  });
}
