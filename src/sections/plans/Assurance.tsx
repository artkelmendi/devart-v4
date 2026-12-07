"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { ClientLogo } from "@/components/ui/ClientLogo";
import { assurances, sizes, type Size } from "@/content/plans";
import { projects } from "@/content/projects";

/**
 * Why it's safe to pick: what each size of business can count on (the visitor's own size is the
 * lit one, and either can be picked here too), four plain promises, and the sites already running,
 * each logo a link to the live site.
 */
export function Assurance({ size, setSize }: { size: Size; setSize: (s: Size) => void }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      q("[data-promise]").forEach((row) => {
        gsap.from(row.querySelector("[data-rule]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: row, start: "top 88%", once: true } });
      });
      gsap.from(q("[data-logo]"), {
        autoAlpha: 0,
        y: 18,
        duration: 1,
        stagger: 0.06,
        ease: "expo.out",
        scrollTrigger: { trigger: q("[data-logos]")[0], start: "top 90%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="safe" className="relative z-10 pt-[var(--section-y)]">
      <div className="shell">
        <div className="grid gap-6 [--signal-x:0.955] md:grid-cols-12 md:items-end md:[--signal-x:0.545]" data-signal="0.5" data-signal-spread="12">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            Safe to pick, at any size
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end" delay={0.1}>
            One shop or a company with a team: the plans are the same, they just grow with you.
          </TextReveal>
        </div>

        {/* the two sizes, side by side; the visitor's own is lit */}
        <div className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-3 md:grid-cols-2" role="radiogroup" aria-label="Your business">
          {(Object.keys(sizes) as Size[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              onClick={() => setSize(s)}
              className={`group rounded-[16px] border p-[clamp(1.25rem,2.6vw,2.25rem)] text-left transition-colors duration-500 ${
                size === s ? "border-ivory/40 bg-ivory/[0.045]" : "border-ivory/10 hover:border-ivory/25"
              }`}
            >
              <span className="flex items-center gap-3 text-[0.875rem] text-mute">
                <span className={`grid size-4 place-items-center rounded-full border transition-colors duration-500 ${size === s ? "border-ivory" : "border-ivory/30"}`}>
                  <span className={`size-2 rounded-full bg-ivory transition-transform duration-500 ease-[var(--ease-expo)] ${size === s ? "scale-100" : "scale-0"}`} />
                </span>
                {sizes[s].label}
              </span>
              <span
                className={`mt-5 block text-[clamp(1.2rem,0.95rem+0.9vw,1.75rem)] leading-[1.3] tracking-[-0.015em] transition-colors duration-500 ${size === s ? "text-ivory" : "text-mute group-hover:text-stone"}`}
              >
                {sizes[s].promise}
              </span>
            </button>
          ))}
        </div>

        {/* the promises */}
        <ul className="mt-[clamp(3rem,7vw,6rem)] [--signal-x:0.975] md:[--signal-x:0.545]" data-signal="0.5" data-signal-spread="10">
          {assurances.map((a) => (
            <li key={a.title} data-promise="" className="relative grid gap-3 py-[clamp(1.5rem,3vw,2.5rem)] md:grid-cols-12 md:gap-6">
              <span data-rule="" className="absolute inset-x-0 top-0 h-px bg-ivory/12" />
              <TextReveal as="h3" className="text-[clamp(1.45rem,1rem+1.5vw,2.4rem)] font-[540] leading-[1.08] tracking-[-0.025em] [font-variation-settings:'wdth'_104] [text-wrap:balance] md:col-span-6">
                {a.title}
              </TextReveal>
              <p className="max-w-[44ch] text-stone md:col-span-5 md:col-start-8">{a.line}</p>
            </li>
          ))}
        </ul>

        {/* the proof: sites already running */}
        <div data-logos="" className="mt-[clamp(2.5rem,5vw,4rem)] border-t border-ivory/12 pt-8">
          <p className="text-[0.875rem] text-mute">Sites already built and running</p>
          <ul className="mt-6 grid grid-cols-2 items-center gap-x-6 gap-y-7 sm:grid-cols-4 lg:grid-cols-8">
            {projects.map((p) => (
              <li key={p.slug} data-logo="">
                <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex text-ivory/50 transition-colors duration-300 hover:text-ivory" data-cursor="Visit" aria-label={`${p.name}, live site`}>
                  <ClientLogo p={p} size="1.2rem" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
