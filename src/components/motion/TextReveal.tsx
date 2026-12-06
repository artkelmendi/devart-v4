"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, SplitText, ScrollTrigger, motion, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";

type SplitBy = "lines" | "words" | "chars";

/**
 * Masked text reveal built on SplitText (re-splits on resize/font load).
 *   <TextReveal as="h2" by="lines">Heading</TextReveal>
 * trigger: "scroll" (default, plays once when 85% down the viewport) | "intro" (after the preloader)
 */
export function TextReveal({
  as: Tag = "div",
  children,
  by = "lines",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration = motion.dur.base * 1.1,
  start = "top 86%",
  className = "",
}: {
  as?: ElementType;
  children: ReactNode;
  by?: SplitBy;
  trigger?: "scroll" | "intro";
  delay?: number;
  stagger?: number;
  duration?: number;
  start?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      let played = false;
      let current: gsap.core.Tween | null = null;

      const split = SplitText.create(el, {
        type: by === "lines" ? "lines" : by === "words" ? "words,lines" : "chars,words,lines",
        mask: "lines",
        linesClass: "split-mask",
        autoSplit: true,
        onSplit(self) {
          const targets = by === "lines" ? self.lines : by === "words" ? self.words : self.chars;
          current = gsap.from(targets, {
            yPercent: 118,
            rotate: by === "chars" ? 6 : 0,
            duration,
            delay,
            ease: motion.ease.out,
            stagger: stagger ?? motion.stagger[by],
            paused: !played,
          });
          return current;
        },
      });

      const play = () => {
        if (played) return;
        played = true;
        current?.play();
      };

      let st: ScrollTrigger | null = null;
      let off = () => {};
      if (trigger === "intro") off = intro.on("done", play);
      else st = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: play });

      return () => {
        off();
        st?.kill();
        split.revert();
      };
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
