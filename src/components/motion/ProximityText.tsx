"use client";

import { useRef } from "react";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "@/lib/gsap";

type Axes = { wght: number; wdth: number };

/**
 * Variable-font proximity effect: characters near the cursor swell in weight and width
 * (Archivo's wght + wdth axes). Words never break mid-word.
 */
export function ProximityText({
  text,
  radius = 200,
  rest = { wght: 560, wdth: 106 },
  peak = { wght: 820, wdth: 125 },
  className = "",
}: {
  text: string;
  radius?: number;
  rest?: Axes;
  peak?: Axes;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || !isFinePointer() || prefersReducedMotion()) return;
      const chars = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-c]"));
      const state = chars.map(() => ({ t: 0 }));
      const tos = state.map((s) => gsap.quickTo(s, "t", { duration: 0.7, ease: "power3.out" }));
      let centers: { x: number; y: number }[] = [];
      const measure = () => {
        centers = chars.map((c) => {
          const r = c.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
      };
      let active = false;
      const move = (e: PointerEvent) => {
        if (!active) {
          measure();
          active = true;
        }
        for (let i = 0; i < chars.length; i++) {
          const d = Math.hypot(e.clientX - centers[i].x, (e.clientY - centers[i].y) * 1.4);
          const t = Math.max(0, 1 - d / radius);
          tos[i](t * t * (3 - 2 * t));
        }
      };
      const leave = () => {
        active = false;
        tos.forEach((to) => to(0));
      };
      const render = () => {
        for (let i = 0; i < chars.length; i++) {
          const t = state[i].t;
          if (t < 0.001 && !chars[i].style.fontVariationSettings) continue;
          chars[i].style.fontVariationSettings = `"wght" ${(rest.wght + (peak.wght - rest.wght) * t).toFixed(0)}, "wdth" ${(rest.wdth + (peak.wdth - rest.wdth) * t).toFixed(1)}`;
        }
      };
      const host = root.closest<HTMLElement>("[data-proximity-host]") ?? root;
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
      window.addEventListener("scroll", leave, { passive: true });
      gsap.ticker.add(render);
      return () => {
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerleave", leave);
        window.removeEventListener("scroll", leave);
        gsap.ticker.remove(render);
      };
    },
    { scope: ref },
  );

  const words = text.split(" ");
  return (
    <span ref={ref} className={className} aria-label={text} role="text">
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
          {Array.from(w).map((c, ci) => (
            <span key={ci} data-c="" className="inline-block">
              {c}
            </span>
          ))}
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
