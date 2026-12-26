"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { ArrowUpRight } from "@/components/ui/icons";
import { biggerMail } from "@/content/copy";
import { useLang } from "@/components/Lang";

/**
 * Past the plans: a project with its own back end, or a developer who wants to work together. Two
 * whole panels to press: cobalt for the app (the studio's Full-stack colour) and ivory for the
 * developer. Pointing at one fills it with ice from below.
 */
export function Bigger() {
  const { c } = useLang();
  const { bigger } = c.plans;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-path]"), { y: 80, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: q("[data-paths]")[0], start: "top 85%", once: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="bigger" className="relative z-10 pt-[var(--section-y)]">
      <div className="shell [--signal-x:0.955] md:[--signal-x:0.7]" data-signal="0.5" data-signal-spread="12">
        <TextReveal as="h2" className="type-h2">
          {bigger.title}
        </TextReveal>
      </div>
      <div data-paths="" className="mt-[clamp(2rem,4vw,3.5rem)] grid gap-1.5 px-2 md:grid-cols-2 md:gap-2.5 lg:px-3">
        {bigger.paths.map((p, i) => (
          <a
            key={p.id}
            data-path=""
            href={biggerMail(c, p)}
            data-cursor={c.ui.cursor.write}
            data-tone={i ? undefined : "dark"}
            className={`group ${i ? "bg-ivory text-ink [--focus:var(--color-ink)]" : "bg-accent-deep text-ivory"} relative flex hover:[--focus:#0d0c0a] min-h-[clamp(15rem,24vw,23rem)] flex-col justify-between gap-10 overflow-hidden rounded-[22px] p-[clamp(1.25rem,2.6vw,2.5rem)] outline-offset-[-8px] lg:rounded-[30px]`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-y-100"
              style={{ background: "var(--solo)" }}
            />
            <span className="relative flex items-start justify-between gap-6 transition-colors duration-500 group-hover:text-[#0d0c0a]">
              <span className="max-w-[9em] text-[clamp(2rem,1.1rem+2.9vw,4rem)] font-[560] leading-[1] tracking-[-0.04em] [font-variation-settings:'wdth'_104]">{p.title}</span>
              <ArrowUpRight className="mt-[0.3em] size-[clamp(1.6rem,1rem+1.6vw,2.6rem)] shrink-0 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:rotate-45" />
            </span>
            <span className="relative text-[1.0625rem] leading-snug transition-colors duration-500 group-hover:text-[#0d0c0a] lg:text-[1.1875rem]">
              <span className="block max-w-[32ch]">{p.line}</span>
              <span className="sr-only">{p.cta}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
