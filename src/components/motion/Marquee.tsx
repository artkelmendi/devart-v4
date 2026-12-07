"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scroll } from "@/lib/scroll";
import { onActive } from "@/lib/active";

/**
 * Infinite marquee whose speed and direction react to scroll velocity.
 *   <Marquee speed={40} reverse>{logos}</Marquee>
 * Content is duplicated once for a seamless loop; the copy is aria-hidden.
 * Hovering slows it down.
 */
export function Marquee({
  children,
  speed = 40,
  reverse = false,
  velocityFactor = 0.06,
  className = "",
  gap = "3.5rem",
}: {
  children: ReactNode;
  /** px per second at rest */
  speed?: number;
  reverse?: boolean;
  velocityFactor?: number;
  className?: string;
  gap?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const t = track.current!;
      const base = reverse ? -1 : 1;
      let x = 0;
      let hover = 1;
      let boost = 1;
      let dir = 1;
      // the track's width comes from a ResizeObserver: reading scrollWidth every frame made the
      // browser redo the page layout mid-frame whenever anything had changed it
      let half = 0;
      const ro = new ResizeObserver(() => (half = t.scrollWidth / 2));
      ro.observe(t);
      // and it only runs while it can be seen
      let on = false;
      const stopActive = onActive(root.current!, (a) => (on = a));
      const tick = (_: number, dms: number) => {
        if (!on || !half) return;
        const v = scroll.velocity;
        dir = Math.abs(v) > 0.4 ? Math.sign(v) : dir;
        boost += (1 + Math.min(Math.abs(v) * velocityFactor * 10, 6) - boost) * 0.1;
        x -= ((speed * dms) / 1000) * base * dir * boost * hover;
        x = ((x % half) + half) % half;
        t.style.transform = `translate3d(${-x}px,0,0)`;
      };
      gsap.ticker.add(tick);
      const el = root.current!;
      const slow = () => gsap.to({ v: hover }, { v: 0.25, duration: 0.6, onUpdate() { hover = this.targets()[0].v; } });
      const fast = () => gsap.to({ v: hover }, { v: 1, duration: 0.6, onUpdate() { hover = this.targets()[0].v; } });
      el.addEventListener("pointerenter", slow);
      el.addEventListener("pointerleave", fast);
      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        stopActive();
        el.removeEventListener("pointerenter", slow);
        el.removeEventListener("pointerleave", fast);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center" style={{ gap, paddingRight: gap }}>
          {children}
        </div>
        <div className="flex shrink-0 items-center" style={{ gap, paddingRight: gap }} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
