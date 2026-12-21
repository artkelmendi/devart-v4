"use client";

import { scrollToTarget } from "@/lib/scroll";
import type { KindId } from "@/components/builder/Sketch";

/**
 * Lets another part of the page hand the visitor to the site builder ("Start with a name"):
 * openBuilder("clinic") picks the kind, glides down to it and puts the caret in the name.
 */
const EVENT = "devart:build";

export function openBuilder(kind: KindId) {
  window.dispatchEvent(new CustomEvent<KindId>(EVENT, { detail: kind }));
  scrollToTarget("#build", -8);
}

export function onOpenBuilder(fn: (kind: KindId) => void) {
  const h = (e: Event) => fn((e as CustomEvent<KindId>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
