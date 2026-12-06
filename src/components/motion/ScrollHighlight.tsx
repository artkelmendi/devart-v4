"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, SplitText, prefersReducedMotion } from "@/lib/gsap";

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

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el, {
        type: "words",
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: dim },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start, end, scrub: 0.4 },
            },
          );
        },
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
