"use client";

/**
 * Intro choreography bus. The preloader says when; sections subscribe so their entrance
 * animations wait for the logo reveal instead of playing underneath it.
 *
 *   "done" — the word stands and its ground is lifting: hero copy, nav and the signal line enter
 */
export type IntroPhase = "done";

const reached = new Set<IntroPhase>();
const listeners: Record<IntroPhase, Set<() => void>> = {
  done: new Set(),
};

export const intro = {
  has(phase: IntroPhase) {
    return reached.has(phase);
  },
  emit(phase: IntroPhase) {
    if (reached.has(phase)) return;
    reached.add(phase);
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
