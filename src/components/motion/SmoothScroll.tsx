"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scroll, emitScroll } from "@/lib/scroll";
import { watchQuality } from "@/lib/quality";

/**
 * Lenis smooth scroll wired into GSAP's ticker + ScrollTrigger.
 * Also maintains the shared scroll store (position, velocity, direction).
 * With reduced motion, and on touch screens, native scroll is kept and only the store is
 * updated: Lenis doesn't smooth touch anyway, and it re-measures the page every time a mobile
 * browser's toolbar slides in or out, which is what made phones jump.
 * It also starts the frame-budget watchdog (lib/quality.ts).
 */
export function SmoothScroll() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const reduce = prefersReducedMotion();
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    let lenis: Lenis | null = null;
    let last = window.scrollY;

    const update = (y: number) => {
      const v = y - last;
      last = y;
      scroll.y = y;
      // smooth velocity so effects ease in and out of motion
      scroll.velocity += (v - scroll.velocity) * 0.25;
      if (Math.abs(v) > 0.1) scroll.direction = v > 0 ? 1 : -1;
      emitScroll();
    };

    if (!reduce && !touch) {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, touchMultiplier: 1.4 });
      scroll.lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
    } else {
      window.addEventListener("scroll", ScrollTrigger.update, { passive: true });
    }

    const tick = (time: number) => {
      if (lenis) {
        lenis.raf(time * 1000);
        update(lenis.animatedScroll);
      } else {
        update(window.scrollY);
      }
      // decay velocity when idle
      scroll.velocity *= 0.92;
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const stopWatch = watchQuality();

    return () => {
      stopWatch();
      gsap.ticker.remove(tick);
      window.removeEventListener("scroll", ScrollTrigger.update);
      lenis?.destroy();
      scroll.lenis = null;
    };
  }, []);

  return null;
}
