"use client";

import { useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scroll, emitScroll, scrollTop, scrollToY, scrollSource, scroller, scrollToTarget } from "@/lib/scroll";
import { intro } from "@/lib/intro";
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
  // phones scroll #scroller, not the page (lib/scroll.ts). Every ScrollTrigger must know before
  // it is made: this layout effect runs before the page's, since this sits before #scroller.
  // (An element, not "#scroller": selectors resolve inside each component's scope.)
  useLayoutEffect(() => {
    const el = scroller();
    if (el) ScrollTrigger.defaults({ scroller: el });
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // start at the top. On phones only while the intro covers the page: someone who began scrolling
    // before the scripts arrived must not be pulled back up
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (!touch || document.documentElement.classList.contains("scroll-locked")) scrollToY(0);

    const reduce = prefersReducedMotion();
    let lenis: Lenis | null = null;
    let last = scrollTop();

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
      if (document.documentElement.classList.contains("scroll-locked")) lenis.stop(); // the logo reveal is on
    } else {
      scrollSource().addEventListener("scroll", ScrollTrigger.update, { passive: true });
    }

    const tick = (time: number) => {
      if (lenis) {
        lenis.raf(time * 1000);
        update(lenis.animatedScroll);
      } else {
        update(scrollTop());
      }
      // decay velocity when idle
      scroll.velocity *= 0.92;
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const stopWatch = watchQuality();

    // arriving from another page with a section in the address ("/#work"): go there once the
    // intro is over (the page starts at the top above, and the preloader holds the scroll)
    const hash = window.location.hash;
    let goTo = 0;
    const offHash =
      hash.length > 1
        ? intro.on("done", () => {
            const go = () => {
              try {
                if (document.querySelector(hash)) scrollToTarget(hash);
              } catch {
                /* not a valid selector: stay at the top */
              }
            };
            goTo = window.setTimeout(() => {
              const from = scrollTop();
              go();
              // ScrollTrigger measuring the page at that very moment cancels it: then go again
              goTo = window.setTimeout(() => Math.abs(scrollTop() - from) < 2 && go(), 500);
            }, 350);
          })
        : () => {};

    return () => {
      offHash();
      window.clearTimeout(goTo);
      stopWatch();
      gsap.ticker.remove(tick);
      scrollSource().removeEventListener("scroll", ScrollTrigger.update);
      lenis?.destroy();
      scroll.lenis = null;
    };
  }, []);

  return null;
}
