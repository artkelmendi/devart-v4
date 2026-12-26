"use client";

import { useEffect, useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { afterRoll } from "@/lib/roll";
import { useLang } from "@/components/Lang";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Words brighten from dim to full as the block scrolls through the viewport.
 *   <ScrollHighlight as="p" className="type-lead">…</ScrollHighlight>
 */
export function ScrollHighlight({
  as: Tag = "p",
  children,
  className = "",
  dim = 0.16,
  start = "top 78%",
  end = "bottom 52%",
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  dim?: number;
  start?: string;
  end?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const first = useRef(true);
  const { lang } = useLang();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    const again = !first.current; // the language changed
    first.current = false;
    if (!el || prefersReducedMotion()) return;
    let split: SplitText | null = null;
    let tween: gsap.core.Tween | null = null;
    const setUp = () => {
      split = SplitText.create(el, {
        type: "words",
        autoSplit: true,
        onSplit(self) {
          tween = gsap.fromTo(
            self.words,
            { opacity: dim },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start, end, scrub: 0.4 },
            },
          );
          return tween;
        },
      });
    };
    // in view it is set up at once, so the new words come in as bright as the old ones left
    const r = again ? el.getBoundingClientRect() : null;
    const seen = !r || (r.bottom > 0 && r.top < window.innerHeight);
    const cancel = seen ? (setUp(), () => {}) : afterRoll(setUp);
    return () => {
      cancel();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      if (el.isConnected) split?.revert();
      else split?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return (
    <Tag key={lang} ref={ref} data-words="" className={className}>
      {children}
    </Tag>
  );
}
