"use client";

import { useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, ScrollTrigger, motion, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { afterRoll } from "@/lib/roll";
import { useLang } from "@/components/Lang";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type SplitBy = "lines" | "words" | "chars";

/**
 * Masked text reveal built on SplitText (re-splits on resize/font load).
 *   <TextReveal as="h2" by="lines">Heading</TextReveal>
 * In the other language it is a new element: already there if it had been revealed, else still to come.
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
  const shown = useRef(false);
  const first = useRef(true);
  const { lang } = useLang();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    const again = !first.current; // the language changed
    first.current = false;
    if (!el || shown.current || prefersReducedMotion()) return;
    let played = false;
    let current: gsap.core.Tween | null = null;
    let split: SplitText | null = null;
    let st: ScrollTrigger | null = null;
    let off = () => {};

    const play = () => {
      if (played) return;
      played = shown.current = true;
      current?.play();
    };
    const setUp = () => {
      split = SplitText.create(el, {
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
      if (trigger === "intro") off = intro.on("done", play);
      else st = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: play });
    };

    // Splitting measures the page, once per text. On a language change that waits until the words
    // have rolled over; a text already on the screen by then simply stays.
    let cancel = () => {};
    if (!again) setUp();
    else
      cancel = afterRoll(() => {
        if (el.getBoundingClientRect().top < window.innerHeight) shown.current = true;
        else setUp();
      });

    return () => {
      cancel();
      off();
      st?.kill();
      current?.kill();
      if (el.isConnected) split?.revert();
      else split?.kill(); // the element is gone with its old words: nothing to put back
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return (
    <Tag key={lang} ref={ref} data-words="" className={className}>
      {children}
    </Tag>
  );
}
