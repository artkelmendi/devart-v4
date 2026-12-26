"use client";

import { gsap } from "@/lib/gsap";

/**
 * Plays a site's scroll capture inside a device screen, as if someone were reading it: from
 * wherever it is down to the bottom of the capture, then back up and down again until stopped;
 * stop glides it back to the hero. A capture is up to four screens tall; it stops where its page
 * ends, and a shorter page takes less time. Several targets move as one (the work index scrolls a
 * site's desktop and phone captures together).
 *   const p = screenScroll([img]); el.onpointerenter = p.play; el.onpointerleave = p.stop;
 */
/** how far up a capture goes to show its last screen, in % of its own height (four screens: -75) */
const endOf = (el: HTMLElement) => (el.offsetHeight ? -100 * (1 - el.parentElement!.clientHeight / el.offsetHeight) : -75);

export function screenScroll(targets: HTMLElement[], { down: full = 9 } = {}) {
  const lead = targets[0];
  let tl: gsap.core.Timeline | null = null;
  let end = -75;
  const yPercent = (_: number, el: HTMLElement) => endOf(el);
  const at = () => gsap.getProperty(lead, "yPercent") as number;

  return {
    play() {
      if (tl) return;
      gsap.killTweensOf(targets);
      end = endOf(lead);
      const down = (full * end) / -75;
      tl = gsap
        .timeline()
        .to(targets, { yPercent, duration: Math.max(1.5, (down * (at() - end)) / -end), ease: "sine.out" })
        .add(
          gsap
            .timeline({ repeat: -1 })
            .to(targets, { yPercent: 0, duration: 2.4, ease: "power3.inOut" }, "+=1.2")
            .to(targets, { yPercent, duration: down, ease: "sine.inOut" }, "+=1"),
        );
      // ease into motion rather than jumping straight to full speed
      tl.timeScale(0);
      gsap.to(tl, { timeScale: 1, duration: 0.6, ease: "power1.out" });
    },
    stop() {
      if (!tl) return;
      gsap.killTweensOf(tl);
      tl.kill();
      tl = null;
      gsap.to(targets, { yPercent: 0, duration: 0.5 + (1.1 * -at()) / -end, ease: "power3.out" });
    },
  };
}
