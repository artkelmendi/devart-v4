"use client";

/**
 * Single place where GSAP plugins are registered and shared motion tokens live.
 * Import { gsap, ScrollTrigger, ... } from "@/lib/gsap" everywhere — never from "gsap" directly —
 * so plugins are always registered before use.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
  // Measuring sets the scroll to 0 and back. ScrollTrigger does that the moment the page has loaded,
  // even mid-swipe, which stops an iPhone's scroll dead and makes the page jump. So that event is
  // ours: refresh(true) waits until nothing is scrolling. Never call refresh() without it.
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,resize" });
  if (document.readyState !== "complete") window.addEventListener("load", () => ScrollTrigger.refresh(true), { once: true });
}

/** Shared motion vocabulary. Tweak here to retune the whole site. */
export const motion = {
  ease: {
    out: "expo.out",
    inOut: "expo.inOut",
    soft: "power3.out",
  },
  dur: {
    fast: 0.5,
    base: 1.1,
    slow: 1.6,
  },
  stagger: {
    chars: 0.028,
    words: 0.05,
    lines: 0.09,
  },
  /** Hex glyphs for scramble effects — a nod to memory dumps. */
  hex: "0123456789ABCDEF",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export { gsap, ScrollTrigger, SplitText, ScrambleTextPlugin, CustomEase, useGSAP };
