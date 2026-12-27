"use client";

import { useRef } from "react";
import { ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { Legal } from "@/content/legal";

/**
 * How a project goes, in five stops. The accent dot travels the line as the page scrolls (across on
 * wide screens, down on phones), and each stop lights up as it is reached. One number, --p, draws it.
 */
export function Steps({ words }: { words: Legal["steps"] }) {
  const root = useRef<HTMLDivElement>(null);
  const last = words.list.length - 1;

  useGSAP(
    () => {
      const el = root.current!;
      if (prefersReducedMotion()) return;
      const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
      const show = (p: number) => {
        el.style.setProperty("--p", p.toFixed(4));
        stops.forEach((s, i) => (s.dataset.on = String(p >= i / last - 0.02)));
      };
      show(0);
      const st = ScrollTrigger.create({ trigger: el, start: "top 82%", end: () => (el.offsetHeight > window.innerHeight * 0.6 ? "bottom 62%" : "top 28%"), onUpdate: (s) => show(s.progress), onRefresh: (s) => show(s.progress) });
      return () => st.kill();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative [--p:1]">
      <h2 className="sr-only">{words.label}</h2>
      {/* the line and its dot; the track is a size container, so the dot's way is measured in it */}
      <div aria-hidden="true" className="absolute left-[5px] top-3 bottom-[3.2rem] w-px [container-type:size] lg:inset-x-0 lg:top-[5px] lg:right-[calc(20%-1.5rem)] lg:bottom-auto lg:h-px lg:w-auto">
        <span className="absolute inset-0 bg-ivory/15" />
        <span className="absolute inset-0 origin-top bg-accent [scale:1_var(--p)] lg:origin-left lg:[scale:var(--p)_1]" />
        <span className="absolute -left-[5px] -top-[5px] size-[11px] rounded-full bg-accent [translate:0_calc(var(--p)*100cqh)] lg:[translate:calc(var(--p)*100cqw)_0]" />
      </div>
      <ol className="grid gap-8 pl-9 lg:grid-cols-5 lg:gap-6 lg:pl-0 lg:pt-10">
        {words.list.map(([name, line], i) => (
          <li key={i} data-stop="" data-on="true" className="group/stop">
            <p className="type-h3 text-ivory/30 transition-colors duration-500 group-data-[on=true]/stop:text-ivory">{name}</p>
            <p className="mt-2 max-w-[26ch] text-note text-mute transition-colors duration-500 group-data-[on=true]/stop:text-stone">{line}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
