"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { example } from "@/content/plans";
import { useLang } from "@/components/Lang";

/**
 * The Website plan's yearly maintenance, made concrete: a year of upkeep for the example shop,
 * one job at a time (month, what was done, a tick), then it starts over. Runs while `active`.
 * Sized in cqw of itself.
 */
export function CareLog({ active }: { active: boolean }) {
  const { c } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = root.current!;
    const rows = el.querySelectorAll<HTMLElement>("[data-log]");
    const ticks = el.querySelectorAll<SVGPathElement>("[data-tick]");
    const t = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4 });
    gsap.set(rows, { autoAlpha: 0, y: 10 });
    gsap.set(ticks, { strokeDasharray: 14, strokeDashoffset: 14 });
    rows.forEach((r, i) => {
      t.to(r, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out" }, i * 0.85).to(ticks[i], { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, i * 0.85 + 0.3);
    });
    t.to(rows, { autoAlpha: 0, y: -6, duration: 0.5, stagger: 0.04, ease: "power2.in" }, "+=2.4");
    tl.current = t;
    if (prefersReducedMotion()) t.progress(0.7);
    return () => {
      t.kill();
      tl.current = null;
    };
  }, []);

  useEffect(() => {
    const t = tl.current;
    if (!t || prefersReducedMotion()) return;
    if (active) t.restart();
    else t.pause();
  }, [active]);

  return (
    <div ref={root} className="rounded-[14px] border border-ivory/10 bg-ink-2/95 [container-type:inline-size]">
      <div className="px-[6cqw] pb-[5cqw] pt-[4.5cqw]">
        <p className="flex items-center justify-between whitespace-nowrap font-[480] text-mute" style={{ fontSize: "max(10px, 4.2cqw)" }}>
          <span>{c.ui.plans.care}</span>
          <span className="text-stone @max-[13rem]:hidden">{example.host}</span>
        </p>
        <ul className="mt-[4cqw] space-y-[3.4cqw] font-[480]" style={{ fontSize: "max(10px, 4.6cqw)" }}>
          {c.plans.log.map(([month, job], i) => (
            <li key={i} data-log="" className="flex items-center gap-[3cqw] text-ivory">
              <span className="type-mono w-[max(9cqw,2.1em)] shrink-0 text-mute" style={{ fontSize: "inherit" }}>
                {month}
              </span>
              <span className="min-w-0 flex-1 truncate">{job}</span>
              <svg viewBox="0 0 20 20" className="size-[5cqw] shrink-0" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="9" stroke="currentColor" strokeOpacity="0.3" />
                <path data-tick="" d="m6 10.2 2.6 2.6L14 7.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
