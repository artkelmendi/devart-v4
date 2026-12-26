"use client";

import { useRef } from "react";
import { gsap, useGSAP, motion, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";

/**
 * Cycles through words with a hex-decoder scramble. Pauses while off-screen.
 * The first word is server-rendered, so it reads fine without JS. Give it a new `key` with new words.
 */
export function ScrambleWords({
  words,
  hold = 2.4,
  chars = motion.hex,
  className = "",
  waitForIntro = true,
}: {
  words: string[];
  hold?: number;
  chars?: string;
  className?: string;
  waitForIntro?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || words.length < 2 || prefersReducedMotion()) return;
      let i = 0;
      let visible = true;
      let call: gsap.core.Tween | null = null;

      const next = () => {
        if (!visible) {
          call = gsap.delayedCall(0.5, next);
          return;
        }
        i = (i + 1) % words.length;
        gsap.to(el, {
          duration: 0.8,
          ease: "none",
          scrambleText: { text: words[i], chars, speed: 0.55, revealDelay: 0.15, tweenLength: true },
        });
        call = gsap.delayedCall(hold + 0.8, next);
      };

      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);
      const start = () => (call = gsap.delayedCall(hold + 0.6, next));
      const off = waitForIntro ? intro.on("done", start) : (start(), () => {});

      return () => {
        off();
        call?.kill();
        io.disconnect();
      };
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {words[0]}
    </span>
  );
}
