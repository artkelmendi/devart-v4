"use client";

import type Lenis from "lenis";

/**
 * Tiny, framework-free scroll store. Canvas effects (signal lines, marquees, shaders)
 * read from it every frame without causing React renders.
 */
type ScrollState = {
  lenis: Lenis | null;
  /** current scroll position in px (smoothed when Lenis runs) */
  y: number;
  /** px per frame, signed; smoothed */
  velocity: number;
  /** 1 = down, -1 = up */
  direction: 1 | -1;
};

export const scroll: ScrollState = {
  lenis: null,
  y: 0,
  velocity: 0,
  direction: 1,
};

type Listener = (s: ScrollState) => void;
const listeners = new Set<Listener>();

export function emitScroll() {
  listeners.forEach((l) => l(scroll));
}

export function onScroll(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * What scrolls. On desktop that's the page (window); in Brave on phones it's #scroller
 * (layout.tsx, globals.css), so its toolbar stays put. Everything that reads or sets the scroll
 * position goes through these, never window.scrollY / window.scrollTo directly.
 */
let box: HTMLElement | null | undefined;
export function scroller(): HTMLElement | null {
  if (box === undefined && typeof window !== "undefined") {
    const el = document.getElementById("scroller");
    box = el && /auto|scroll/.test(getComputedStyle(el).overflowY) ? el : null;
  }
  return box ?? null;
}
export const scrollTop = () => scroller()?.scrollTop ?? window.scrollY;
export const scrollHeight = () => scroller()?.scrollHeight ?? document.documentElement.scrollHeight;
/** where to listen for "scroll" */
export const scrollSource = (): HTMLElement | Window => scroller() ?? window;
export function scrollToY(y: number, smooth = false) {
  (scroller() ?? window).scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
}

/**
 * Stop or allow page scrolling (the intro, the mobile menu). Works with or without Lenis:
 * phones scroll natively (see SmoothScroll), so the lock is a class on <html> as well.
 */
export function lockScroll(on: boolean) {
  document.documentElement.classList.toggle("scroll-locked", on);
  if (on) scroll.lenis?.stop();
  else scroll.lenis?.start();
}

/** Smoothly scroll to an element, a selector or a y value. Falls back to native when Lenis is off. */
export function scrollToTarget(target: string | HTMLElement | number, offset = 0) {
  if (scroll.lenis) {
    scroll.lenis.scrollTo(target, { offset, duration: 1.6 });
    return;
  }
  if (typeof target === "number") {
    scrollToY(target + offset, true);
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (el) scrollToY(el.getBoundingClientRect().top + scrollTop() + offset, true);
}
