"use client";

/**
 * Intro choreography bus. The preloader drives the phases; sections subscribe so
 * their entrance animations wait for the logo reveal instead of playing underneath it.
 *
 *   "handoff" — the preloader wordmark has landed on the hero wordmark (swap them)
 *   "done"    — the overlay is gone; hero copy, nav and the signal line may enter
 */
export type IntroPhase = "handoff" | "done";

const reached = new Set<IntroPhase>();
const listeners: Record<IntroPhase, Set<() => void>> = {
  handoff: new Set(),
  done: new Set(),
};

export const intro = {
  has(phase: IntroPhase) {
    return reached.has(phase);
  },
  emit(phase: IntroPhase) {
    if (reached.has(phase)) return;
    reached.add(phase);
    // "done" implies "handoff"
    if (phase === "done" && !reached.has("handoff")) intro.emit("handoff");
    listeners[phase].forEach((fn) => fn());
    listeners[phase].clear();
  },
  /** Run fn once the phase is reached (immediately if it already was). Returns an unsubscribe. */
  on(phase: IntroPhase, fn: () => void) {
    if (reached.has(phase)) {
      fn();
      return () => {};
    }
    listeners[phase].add(fn);
    return () => {
      listeners[phase].delete(fn);
    };
  },
};
