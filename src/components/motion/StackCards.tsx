"use client";

import { Children, useRef, type ReactNode } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Stacking scroll cards: each child sticks below the nav, slightly lower than the one
 * before it; as the next card slides over, the covered card recedes (scale + dim + tilt).
 *   <StackCards>{items.map(i => <Card …/>)}</StackCards>
 * A card taller than the screen (every card on a phone) can't stick at the top without
 * hiding its own bottom, so it scrolls through and sticks by its bottom edge instead:
 *   top = min(the usual slot, 100svh − card height − gap)
 * Everything is in svh, the viewport with the browser bars showing, so the stack doesn't
 * move when Safari/Chrome/Brave show or hide their toolbars while you scroll.
 * Pure CSS sticky does the stacking; GSAP only scrubs the recede, so it degrades gracefully.
 * A card the next one has covered gets `data-covered`, so the demo inside it can pause.
 */
const GAP = "1rem"; // space under a tall card's bottom edge while it is stuck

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
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", root.current);
      const n = cards.length;

      // each card's own height feeds its sticky top and its recede origin
      const sync = () => {
        let changed = false;
        cards.forEach((c) => {
          const h = `${c.offsetHeight}px`;
          if (c.style.getPropertyValue("--card-h") !== h) {
            c.style.setProperty("--card-h", h);
            changed = true;
          }
        });
        return changed;
      };
      sync();
      let timer = 0;
      const ro = new ResizeObserver(() => {
        if (!sync()) return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      cards.forEach((c) => ro.observe(c));

      // once the next card has slid over most of this one, mark it covered so its demo can rest
      // (see lib/active.ts); a tall card sticks with a negative top, so this still means "hidden"
      cards.forEach((card, i) => {
        if (i === n - 1) return;
        ScrollTrigger.create({
          trigger: cards[i + 1],
          start: () => `top ${(parseFloat(getComputedStyle(card).top) || 0) + card.offsetHeight * 0.25}px`,
          end: "max",
          invalidateOnRefresh: true,
          onToggle: (self) => card.toggleAttribute("data-covered", self.isActive),
        });
      });

      if (!prefersReducedMotion()) {
        const last = cards[n - 1];
        cards.forEach((card, i) => {
          if (i === n - 1) return;
          const inner = card.querySelector<HTMLElement>("[data-stack-inner]")!;
          const shade = card.querySelector<HTMLElement>("[data-stack-shade]")!;
          const depth = n - 1 - i;
          gsap.set(inner, { transformPerspective: 1400 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top bottom",
              endTrigger: last,
              // the last card reaching its own sticky top (negative for a tall card)
              end: () => `top ${parseFloat(getComputedStyle(last).top) || 0}px`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          tl.to(inner, { scale: 1 - depth * 0.045, rotateX: 4 }, 0);
          tl.fromTo(shade, { opacity: 0 }, { opacity: Math.min(0.55, depth * 0.2) }, 0);
        });
        ScrollTrigger.refresh();
      }

      return () => {
        ro.disconnect();
        window.clearTimeout(timer);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`relative ${className}`}>
      {items.map((child, i) => (
        <div
          key={i}
          data-stack-card=""
          className="sticky mb-6 last:mb-0 lg:mb-[6vh]"
          style={{ top: `min(calc(${top} + ${i * offset}px), calc(100svh - var(--card-h, 0px) - ${GAP}))` }}
        >
          <div
            data-stack-inner=""
            className="relative will-change-transform"
            // recede from the top of the part that is on screen while stuck
            style={{ transformOrigin: `50% max(0px, calc(var(--card-h, 0px) + ${GAP} - 100svh))` }}
          >
            {child}
            <div data-stack-shade="" aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[16px] bg-ink opacity-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
