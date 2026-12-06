"use client";

/**
 * Events from the background signal lines, so page elements can react to them.
 *   signal.on("node", ({ el }) => …)   a packet burst just passed through a [data-signal-node]
 */
type NodeEvent = { el: Element; x: number; y: number };
type Handlers = { node: NodeEvent };
type Name = keyof Handlers;

const subs: { [K in Name]: Set<(e: Handlers[K]) => void> } = { node: new Set() };

export const signal = {
  on<K extends Name>(name: K, fn: (e: Handlers[K]) => void) {
    subs[name].add(fn);
    return () => void subs[name].delete(fn);
  },
  emit<K extends Name>(name: K, e: Handlers[K]) {
    subs[name].forEach((fn) => fn(e));
  },
};
