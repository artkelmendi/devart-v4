"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { TextLink } from "@/components/ui/PillLink";
import { bigger, biggerMail } from "@/content/plans";
import { site } from "@/content/site";

/**
 * Past the plans: a project with its own back end gets its own plan, and developers can get in
 * touch to work together. Two paths side by side, each with its own email; the rule between them
 * draws down as they come in.
 */
export function Bigger() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-paths]")[0], start: "top 82%", once: true } });
      tl.from(q("[data-rule]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 1.4, ease: "expo.out" }, 0)
        .from(q("[data-split]"), { scaleY: 0, transformOrigin: "50% 0%", duration: 1.4, ease: "expo.out" }, 0.15)
        .from(q("[data-path]"), { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.12, ease: "expo.out" }, 0.1)
        .from(q("[data-chip]"), { autoAlpha: 0, y: 10, duration: 0.8, stagger: 0.05, ease: "expo.out" }, 0.45);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="bigger" className="relative z-10 pt-[var(--section-y)]">
      {/* hold the signal line in the right margin (the split on desktop) to the end, so it bends after the copy */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px [--signal-x:0.975] md:[--signal-x:0.5]" data-signal="0.5" data-signal-at="1" data-signal-spread="8" />
      <div className="shell">
        <div className="grid gap-6 [--signal-x:0.955] md:grid-cols-12 md:items-end md:[--signal-x:0.545]" data-signal="0.5" data-signal-spread="12">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            {bigger.title}
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end" delay={0.1}>
            {bigger.intro}
          </TextReveal>
        </div>

        <div data-paths="" className="relative mt-[clamp(2.5rem,5vw,4.5rem)] grid [--signal-x:0.975] md:grid-cols-12 md:[--signal-x:0.5]" data-signal="0.5" data-signal-spread="8">
          <span data-rule="" className="absolute inset-x-0 top-0 h-px bg-ivory/12" />
          {/* between the two paths on desktop; the signal line runs down it */}
          <span data-split="" className="absolute bottom-0 left-1/2 top-0 hidden w-px bg-ivory/12 md:block" />
          {bigger.paths.map((p, i) => (
            <div
              key={p.id}
              data-path=""
              className={`flex flex-col gap-5 py-[clamp(1.75rem,3.5vw,3rem)] md:col-span-6 ${i === 0 ? "md:pr-[clamp(2rem,5vw,5rem)]" : "border-t border-ivory/12 md:border-t-0 md:pl-[clamp(2rem,5vw,5rem)]"}`}
            >
              <h3 className="text-[clamp(1.45rem,1rem+1.5vw,2.4rem)] font-[540] leading-[1.08] tracking-[-0.025em] [font-variation-settings:'wdth'_104] [text-wrap:balance]">
                {p.title}
              </h3>
              <p className="max-w-[46ch] text-stone">{p.line}</p>
              {p.stack.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="What it’s built with">
                  {p.stack.map((s) => (
                    <li key={s} data-chip="" className="rounded-full border border-ivory/20 px-3.5 py-1.5 text-[0.875rem] text-stone">
                      {s}
                    </li>
                  ))}
                </ul>
              )}
              <TextLink href={biggerMail(site.email, p)} label={p.cta} className="mt-auto pt-2 text-[1.05rem] hover:text-accent" data-cursor="Write" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
