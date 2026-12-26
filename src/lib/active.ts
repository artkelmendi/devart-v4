"use client";

import { scroller } from "@/lib/scroll";

/**
 * Tells an animated piece when it is worth animating: `cb(true)` once it is on screen and not
 * buried under a stacked card (StackCards marks a card `data-covered` once the next one has slid
 * over it), `cb(false)` otherwise. Demos stop their loops on false, so only what you can see runs.
 *   useEffect(() => onActive(el, (on) => (on ? start() : stop())), []);
 */
const all = new Set<() => void>();
let resting = false;
export const isResting = () => resting;
/** everything here stops for a moment (a slow device busy with the language change) */
export function rest(on: boolean) {
  resting = on;
  all.forEach((emit) => emit());
}

export function onActive(el: Element, cb: (active: boolean) => void, rootMargin = "0px") {
  const card = el.closest("[data-stack-card]");
  let seen = false;
  let state: boolean | null = null;
  const emit = () => {
    const on = seen && !resting && !card?.hasAttribute("data-covered");
    if (on === state) return;
    state = on;
    cb(on);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      emit();
    },
    // on phones the page scrolls inside #scroller; observing against it lets the margin reach
    { root: scroller(), rootMargin },
  );
  io.observe(el);
  all.add(emit);
  const mo = card ? new MutationObserver(emit) : null;
  if (card) mo!.observe(card, { attributes: true, attributeFilter: ["data-covered"] });
  return () => {
    io.disconnect();
    all.delete(emit);
    mo?.disconnect();
  };
}
