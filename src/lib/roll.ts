"use client";

import { ScrollTrigger, prefersReducedMotion } from "./gsap";
import { rest } from "./active";
import { quality } from "./quality";
import { scroll, scrollTop, scrollToY } from "./scroll";
import { tellLang } from "./lang";

/**
 * The language switch: every line on the screen rolls over to the other language, the way a link's
 * label does on hover, in a wave that starts at the switch. The pictures, the canvases and the page
 * itself stay where they are.
 * It is one View Transition in which each text on screen is a piece of its own: the old words leave
 * through the top of their own box while the new ones come up from below, and the box glides to its
 * new place and size (so buttons widen and the menu makes room). The words change in between, while
 * the browser holds the picture. On a slow device the page's own animations rest until the words are
 * there, and a scroll or a touch ends the roll at once. Without the API, or with reduced motion, they simply change.
 */
type VT = { finished: Promise<void>; ready: Promise<void>; skipTransition: () => void };
type VTDocument = Document & { startViewTransition?: (update: () => void) => VT };
type Kind = "words" | "pill" | "bar";
type Piece = { name: string; kind: Kind; el: HTMLElement; home: Element; nth: number; text: string; at: number; pad: number; r: DOMRect; inPill: boolean };

const WAVE = 420; // ms from the first text to the last
const NEAR = 24; // px past the screen's edges still counts as on screen
const MOST = 70; // pieces; more than a screen ever holds
const SLOW = 380; // ms; a device that needs longer to change the words rests everything else

/** the element that is one text: a rolling label, a revealed block, or the nearest box around the words */
function blockOf(node: Text): HTMLElement | null {
  let el = node.parentElement;
  const whole = el?.closest<HTMLElement>(".roll, [data-words]");
  if (whole) return whole;
  // letters and words set as little boxes of their own belong to the line around them
  while (el && !el.matches("a.inline-block") && /^(inline|inline-block|contents)$/.test(getComputedStyle(el).display)) el = el.parentElement;
  return el;
}

function onScreen(el: HTMLElement, r: DOMRect) {
  if (r.width < 2 || r.height < 2 || r.bottom < -NEAR || r.top > innerHeight + NEAR || r.right < 0 || r.left > innerWidth) return false;
  if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
  // something lying over it (the next service card, the open menu): then it must not be lifted out
  const x = Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 40)));
  const y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
  const above = document.elementsFromPoint(x, y);
  const at = above.findIndex((h) => el.contains(h) || h.contains(el));
  if (at < 1 || el.closest("[data-stage]")) return true;
  return !above.slice(0, at).some((h) => {
    const c = getComputedStyle(h).backgroundColor;
    return h.matches("img,video") || !(c === "transparent" || /[,/] ?0\)$/.test(c));
  });
}

function collect(x: number, y: number): Piece[] {
  const found = new Map<HTMLElement, DOMRect>();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue!.trim() && !n.parentElement!.closest("script,style,.sr-only,[data-still],svg") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  while (walk.nextNode() && found.size < MOST) {
    const el = blockOf(walk.currentNode as Text);
    if (!el || found.has(el) || el === document.body) continue;
    const r = el.getBoundingClientRect();
    if (onScreen(el, r)) found.set(el, r);
  }
  // a text inside another one's box is part of it
  const all = [...found].filter(([el]) => ![...found.keys()].some((o) => o !== el && o.contains(el)));
  // a button's shape, or a link's arrow and underline, travels with its words
  const boxOf = (el: HTMLElement) => el.closest<HTMLElement>("[data-pill]") ?? el.closest<HTMLElement>("a:has(svg)");
  const pills = [...new Set(all.map(([el]) => boxOf(el)).filter((b): b is HTMLElement => !!b && !found.has(b)))];
  const far = Math.hypot(innerWidth * 0.55, innerHeight);
  const wait = (r: DOMRect) => Math.round(Math.min(1, Math.hypot((r.left + r.width / 2 - x) * 0.55, r.top + r.height / 2 - y) / far) * WAVE);
  const piece = (kind: Kind, el: HTMLElement, i: number, r = el.getBoundingClientRect()): Piece => ({
    name: `${kind}-${i}`,
    kind,
    el,
    home: el.parentElement!,
    nth: [...el.parentElement!.children].indexOf(el),
    text: el.textContent ?? "",
    at: wait(boxOf(el)?.getBoundingClientRect() ?? r),
    pad: Math.ceil(parseFloat(getComputedStyle(el).fontSize) * 0.1),
    r,
    inPill: !!el.closest("[data-pill]"),
  });
  // the menu bar comes along as it is, or the page's words would pass over it
  const bars = [...document.querySelectorAll<HTMLElement>("body header")].filter((h) => onScreen(h, h.getBoundingClientRect()));
  return [...bars.map((el, i) => piece("bar", el, i)), ...pills.map((el, i) => piece("pill", el, i)), ...all.map(([el, r], i) => piece("words", el, i, r))];
}

/**
 * One piece's motion, from where it was to `to`, where it is now (null: it left the screen). Only
 * transforms move, so the browser animates it without laying anything out: the box glides from its
 * old place, a button's shape stretches from its old size, and the old words and the new ones roll
 * by as one drum, so they never run into each other. They all share one curve.
 */
const rules = (p: Piece, same: boolean, to: DOMRect | null) => {
  const n = p.name;
  const time = `.8s ${p.at}ms cubic-bezier(.6,0,.1,1) both`;
  const dx = to ? p.r.left - to.left : 0;
  const dy = to ? p.r.top - to.top : 0;
  const glide = `@keyframes glide-${n}{from{translate:${dx}px ${dy}px}}::view-transition-group(${n}){animation:glide-${n} ${time}`;
  if (p.kind === "pill") {
    const size = to ? `${p.r.width / to.width} ${p.r.height / to.height}` : "1";
    return `${glide}}@keyframes size-${n}{from{scale:${size}}}::view-transition-image-pair(${n}){transform-origin:0 0;animation:size-${n} ${time}}::view-transition-old(${n}),::view-transition-new(${n}){height:100%;object-fit:fill;animation-duration:.8s;animation-delay:${p.at}ms}`;
  }
  const images = `::view-transition-old(${n}),::view-transition-new(${n}){width:auto;height:auto;mix-blend-mode:normal`;
  if (same || p.kind === "bar") return `${glide}}${images};animation:none}::view-transition-old(${n}){display:none}`;
  // the window the words roll through: as tall as the taller of the two texts
  const h = to?.height ?? p.r.height;
  const tall = Math.max(p.r.height, h);
  const wide = to ? Math.min(0, to.width - p.r.width) : 0; // in a button: room for the longer label
  return `${glide};clip-path:inset(-${p.pad}px ${p.inPill ? `${wide}px` : "-100vw"} ${h - tall - p.pad}px ${p.inPill ? "0px" : "-100vw"})}${images};--drum:${Math.ceil(tall + 2 * p.pad)}px}::view-transition-old(${n}){animation:words-out ${time}}::view-transition-new(${n}){animation:words-in ${time}}`;
};

/** where the reader is: the section across the middle of the screen, and how far through it */
function hold() {
  const mid = innerHeight / 2;
  const sec = [...document.querySelectorAll<HTMLElement>("main > section, footer")].find((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= mid && r.bottom > mid;
  });
  if (!sec) return () => {};
  const r = sec.getBoundingClientRect();
  const k = (mid - r.top) / r.height;
  return () => {
    const now = sec.getBoundingClientRect();
    const y = scrollTop() + now.top + now.height * k - mid;
    scroll.lenis?.resize();
    if (scroll.lenis) scroll.lenis.scrollTo(y, { immediate: true, force: true });
    else scrollToY(y);
  };
}

/** work that can wait until the words are there (measuring texts further down the page) */
const later: (() => void)[] = [];
export function afterRoll(fn: () => void) {
  let off = false;
  const run = () => {
    if (!off) fn();
  };
  if (stop) later.push(run);
  else window.setTimeout(run, 60);
  return () => {
    off = true;
  };
}

const HANDS = ["wheel", "touchmove"] as const;

/** pressed again while the words are still rolling: that roll ends at once */
let stop: (() => void) | null = null;

/** change the words with `update`, rolling them over from (x, y) */
export function rollWords(x: number, y: number, update: () => void) {
  const change = () => {
    const back = hold();
    update();
    tellLang();
    // the one place it measures at once: nothing is scrolling (the switch was just pressed)
    ScrollTrigger.refresh();
    back();
    ScrollTrigger.update();
    // what follows the scroll with a delay is already there, not on its way
    ScrollTrigger.getAll().forEach((t) => {
      if (typeof t.vars.scrub !== "number") return;
      (t.getTween?.() as gsap.core.Tween | undefined)?.pause?.();
      t.animation?.totalProgress(t.progress);
    });
  };
  const doc = document as VTDocument;
  if (prefersReducedMotion() || typeof doc.startViewTransition !== "function") return change();

  stop?.();
  const pieces = collect(x, y);
  pieces.forEach((p) => p.el.style.setProperty("view-transition-name", p.name));
  const css = document.createElement("style");
  rest(true); // the screen holds still until the words have changed anyway
  const vt = doc.startViewTransition(() => {
    pieces.forEach((p) => p.el.style.removeProperty("view-transition-name"));
    const t = performance.now();
    change();
    if (stop !== end) return;
    rest(quality.low || performance.now() - t > SLOW);
    // the same places, now with the new words (a revealed block is a new element in the old one's place)
    css.textContent = "::view-transition-old(root),::view-transition-new(root){animation-duration:.3s}" + pieces
      // measured all together first: naming one makes the browser lay the page out again for the next
      .map((p) => {
        if (!p.el.isConnected) p.el = (p.home.children[p.nth] as HTMLElement) ?? p.el;
        const r = p.el.getBoundingClientRect();
        const here = p.el.isConnected && onScreen(p.el, r);
        return [p, here ? r : null] as const;
      })
      .map(([p, r]) => {
        if (r) p.el.style.setProperty("view-transition-name", p.name);
        return rules(p, p.el.textContent === p.text, r);
      })
      .join("");
    document.head.appendChild(css);
  });
  const clean = () => {
    if (stop !== end) return;
    stop = null;
    rest(false);
    HANDS.forEach((e) => window.removeEventListener(e, end));
    pieces.forEach((p) => p.el.style.removeProperty("view-transition-name"));
    css.remove();
    later.splice(0).forEach((fn, i) => window.setTimeout(fn, 60 + i * 30)); // one by one, not all in one frame
  };
  const end = () => {
    vt.skipTransition();
    clean();
  };
  stop = end;
  HANDS.forEach((e) => window.addEventListener(e, end, { passive: true }));
  // skipped (a hidden tab, a second press): the words have changed all the same
  vt.ready.catch(() => {});
  vt.finished.then(clean, clean);
}
