"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { TextLink } from "@/components/ui/PillLink";
import { plans, compare, planMail, scope, type Size } from "@/content/plans";
import { ArrowDown } from "@/components/ui/icons";
import { site } from "@/content/site";
import { PlanMark } from "@/components/plans/PlanMark";

/**
 * The plans side by side. When the table comes into view the ticks draw in, plan by plan, the
 * way the plans build on each other; pointing at a plan lifts its column and dims the others.
 */
export function Compare({ size }: { size: Size }) {
  const root = useRef<HTMLElement>(null);
  const [col, setCol] = useState<number | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const ticks = q<SVGPathElement>("[data-draw]");
      gsap.set(ticks, { strokeDasharray: 16, strokeDashoffset: 16 });
      gsap.set(q("[data-ring]"), { scale: 0.4, autoAlpha: 0, transformOrigin: "50% 50%" });
      gsap.set(q("[data-rule]"), { scaleX: 0, transformOrigin: "0% 50%" });
      const tl = gsap.timeline({ scrollTrigger: { trigger: q("table")[0], start: "top 78%", once: true } });
      tl.to(q("[data-rule]"), { scaleX: 1, duration: 1.2, stagger: 0.05, ease: "expo.out" }, 0);
      // column by column, then down each column: Website first, then what Social adds, then Video
      [0, 1, 2].forEach((c) => {
        tl.to(q(`[data-col="${c}"] [data-ring]`), { scale: 1, autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: "back.out(2)" }, 0.25 + c * 0.42).to(
          q(`[data-col="${c}"] [data-draw]`),
          { strokeDashoffset: 0, duration: 0.4, stagger: 0.06, ease: "power2.out" },
          0.4 + c * 0.42,
        );
      });
    },
    { scope: root },
  );

  const dim = (c: number) => (col !== null && col !== c ? "opacity-35" : "opacity-100");
  const cell = "transition-opacity duration-500";

  return (
    <section ref={root} id="compare" className="relative z-10 pt-[var(--section-y)]">
      <div className="shell">
        <div className="grid gap-6 [--signal-x:0.955] md:grid-cols-12 md:items-end md:[--signal-x:0.545]" data-signal="0.5" data-signal-at="0.5" data-signal-spread="12">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            Side by side
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end" delay={0.1}>
            Duo has everything in Solo, and Trio everything in Duo. Pick the one that covers what you’d rather not do yourself.
          </TextReveal>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4.5rem)] [--signal-x:0.975] lg:[--signal-x:0.985]" data-signal="0.5" data-signal-at="0" data-signal-spread="8">
          {/* at the right margin before the table starts, so the line never runs through the ticks */}
          <table className="w-full border-collapse text-left" onMouseLeave={() => setCol(null)}>
            <caption className="sr-only">What each plan includes</caption>
            <thead>
              <tr className="align-bottom">
                <th scope="col" className="w-[46%] pb-5 text-label text-mute md:w-[52%]">
                  What you get
                </th>
                {plans.map((p, i) => (
                  <th
                    key={p.id}
                    scope="col"
                    data-col={i}
                    onMouseEnter={() => setCol(i)}
                    className={`${cell} ${dim(i)} pb-5 text-center font-normal md:text-left`}
                  >
                    <span className="flex items-center justify-center gap-[0.3em] text-[clamp(1.15rem,0.8rem+1.4vw,2.1rem)] font-[560] leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_106] md:justify-start" style={{ color: p.color }}>
                      {p.name}
                      <span className="hidden md:inline-flex"><PlanMark n={i + 1} color={p.color} className="text-[0.42em]" /></span>
                    </span>
                    <span className="mt-2 block text-micro text-stone md:text-label">
                      {i > 0 && <span className="text-mute">+ </span>}
                      {p.word}
                    </span>
                    <span className="mt-1 hidden text-caption text-mute md:block">{i === 0 ? "Built once, then yearly" : "Monthly"}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.map((r) => (
                <tr key={r.label} className="relative">
                  <th scope="row" className="relative py-[clamp(0.85rem,1.6vw,1.25rem)] pr-4 text-[clamp(0.9rem,0.85rem+0.3vw,1.0625rem)] font-[440] leading-snug text-stone">
                    <span data-rule="" className="absolute inset-x-0 top-0 h-px bg-ivory/10" />
                    {r.label}
                  </th>
                  {r.in.map((on, i) => (
                    <td key={i} data-col={i} onMouseEnter={() => setCol(i)} className={`${cell} ${dim(i)} relative text-center md:text-left`}>
                      <span data-rule="" className="absolute inset-x-0 top-0 h-px bg-ivory/10" />
                      {on ? (
                        <svg viewBox="0 0 24 24" className="inline-block size-[clamp(1.25rem,1rem+0.6vw,1.6rem)]" fill="none" role="img" aria-label="Included" style={{ color: plans[i].color }}>
                          {/* fill and rim meet, never overlap, so the fade has no darker edge */}
                          <g data-ring="">
                            <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" />
                            <circle cx="12" cy="12" r="11" stroke="currentColor" strokeOpacity="0.45" />
                          </g>
                          <path data-draw="" d="m7.4 12.3 3 3 6.2-6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <span className="inline-block h-px w-4 bg-ivory/25 align-middle md:ml-1" role="img" aria-label="Not included" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-6 text-label text-mute">
                  <span className="hidden md:inline">Prices depend on your business. Ask, and you’ll get a clear quote.</span>
                </td>
                {plans.map((p, i) => (
                  <td key={p.id} data-col={i} onMouseEnter={() => setCol(i)} className={`${cell} ${dim(i)} pt-6 text-center md:text-left`}>
                    <TextLink href={planMail(site.email, p, size)} label="Ask" className="text-note" style={{ color: p.color }} data-cursor="Write" aria-label={`Ask about ${p.name} (${p.what})`} />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
          <p className="mt-4 text-label text-mute md:hidden">Prices depend on your business. Ask, and you’ll get a clear quote.</p>
          {/* what the plans are for, and where bigger builds go */}
          {/* the signal line keeps to the right margin past it, then bends */}
          <div
            className="mt-[clamp(2rem,4vw,3.5rem)] flex flex-col gap-3 rounded-[14px] bg-ivory/[0.05] p-[clamp(1.25rem,2.4vw,2rem)] [--signal-x:0.975] md:flex-row md:items-center md:justify-between md:gap-10 lg:[--signal-x:0.985]"
            data-signal="0.5"
            data-signal-spread="8"
          >
            <p className="max-w-[62ch] text-stone">{scope}</p>
            <TextLink href="#bigger" label="Bigger builds" icon={<ArrowDown className="size-[1em]" />} className="shrink-0 text-note hover:text-accent" />
          </div>
        </div>
      </div>
    </section>
  );
}
