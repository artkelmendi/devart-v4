"use client";

/**
 * Events from the background signal lines, so page elements can react to them.
 *   signal.on("node", ({ el }) => …)   a packet burst just passed through a [data-signal-node]
 *   signal.emit("focus", { i })        brighten the strands of palette colour i (null: all);
 *                                      burst: also send a packet burst down those strands
 */
type NodeEvent = { el: Element; x: number; y: number };
/** a page part points at one strand colour (a plan on /plans); null lets all of them shine */
type FocusEvent = { i: number | null; burst?: boolean };
type Handlers = { node: NodeEvent; focus: FocusEvent };
type Name = keyof Handlers;

const subs: { [K in Name]: Set<(e: Handlers[K]) => void> } = { node: new Set(), focus: new Set() };

export const signal = {
  on<K extends Name>(name: K, fn: (e: Handlers[K]) => void) {
    subs[name].add(fn);
    return () => void subs[name].delete(fn);
  },
  emit<K extends Name>(name: K, e: Handlers[K]) {
    subs[name].forEach((fn) => fn(e));
  },
};
