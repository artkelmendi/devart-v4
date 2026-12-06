"use client";

import { Children, useRef, type ReactNode } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Stacking scroll cards: each child sticks below the nav, slightly lower than the one
 * before it; as the next card slides over, the covered card recedes (scale + dim + tilt).
 *   <StackCards>{items.map(i => <Card …/>)}</StackCards>
 * Below 1024px cards simply flow (they are taller than a phone screen).
 * Pure CSS sticky does the stacking; GSAP only scrubs the recede, so it degrades gracefully.
 */
export function StackCards({
  children,
  offset = 22,
  top = "calc(var(--nav-h) + 1rem)",
  className = "",
}: {
  children: ReactNode;
  /** px each card sits below the previous one */
  offset?: number;
  /** sticky top of the first card */
  top?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      // stacking needs cards that fit the viewport, so it is a desktop behaviour
      mm.add("(min-width: 1024px)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", root.current);
        const n = cards.length;
        cards.forEach((card, i) => {
          if (i === n - 1) return;
          const inner = card.querySelector<HTMLElement>("[data-stack-inner]")!;
          const shade = card.querySelector<HTMLElement>("[data-stack-shade]")!;
          const depth = n - 1 - i;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top bottom",
              endTrigger: cards[n - 1],
              end: `top ${parseFloat(getComputedStyle(cards[n - 1]).top) || 0}px`,
              scrub: true,
            },
          });
          tl.to(inner, { scale: 1 - depth * 0.045, rotateX: 4, transformOrigin: "50% 0%" }, 0);
          tl.fromTo(shade, { opacity: 0 }, { opacity: Math.min(0.55, depth * 0.2) }, 0);
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`relative ${className}`} style={{ perspective: "1400px" }}>
      {items.map((child, i) => (
        <div
          key={i}
          data-stack-card=""
          className="mb-6 last:mb-0 lg:sticky lg:mb-[6vh]"
          style={{ top: `calc(${top} + ${i * offset}px)` }}
        >
          <div data-stack-inner="" className="relative will-change-transform">
            {child}
            <div data-stack-shade="" aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[16px] bg-ink opacity-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
