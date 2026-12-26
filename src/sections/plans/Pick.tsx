"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { signal } from "@/lib/signal";
import { PillLink } from "@/components/ui/PillLink";
import { plans as base, type Size } from "@/content/plans";
import { fill, planMail } from "@/content/copy";
import { useLang } from "@/components/Lang";

// one object, so React never writes it again over the colour a tap has set
const START = { background: base[0].fill };

/**
 * Which one is yours, as a sentence you finish by tapping: "I run a small business and I need a
 * website + Instagram + videos." Each word that joins makes the plan one bigger, and the whole
 * panel floods with that plan's colour from the word you touched. Under it, the plan it adds up to
 * and the email that asks for it. Until someone touches it, it adds Instagram once by itself, so
 * it's clear the words can be tapped.
 */
export function Pick({ size, setSize }: { size: Size; setSize: (s: Size) => void }) {
  const { c } = useLang();
  const { list: plans, sizes } = c.plans;
  const { pick } = c.ui.plans;
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLButtonElement | null)[]>([]);
  const [plan, setPlan] = useState(0);
  const now = useRef(0);
  const yours = useRef(false);

  const choose = (i: number, from: HTMLElement | null) => {
    if (i === now.current) return;
    const was = now.current;
    now.current = i;
    setPlan(i);
    signal.emit("focus", { i, burst: true });
    const f = flood.current!;
    gsap.killTweensOf(f);
    panel.current!.style.background = plans[was].fill;
    f.style.background = plans[i].fill;
    if (prefersReducedMotion() || !from) return;
    const p = panel.current!.getBoundingClientRect();
    const r = from.getBoundingClientRect();
    const x = r.left - p.left + r.width / 2;
    const y = r.top - p.top + r.height / 2;
    const far = Math.hypot(Math.max(x, p.width - x), Math.max(y, p.height - y));
    gsap.fromTo(f, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)`, duration: 0.95, ease: "power3.inOut", clearProps: "clipPath" });
  };
  const tap = (i: number, el: HTMLElement) => {
    yours.current = true;
    // a word that's in, and the last one, leaves again; the website always stays
    choose(i === now.current && i > 0 ? i - 1 : i, el);
  };

  useEffect(() => {
    let wait: gsap.core.Tween | null = null;
    const off = onActive(panel.current!, (on) => {
      signal.emit("focus", { i: on ? now.current : null });
      wait?.kill();
      if (on && !yours.current && now.current === 0) wait = gsap.delayedCall(1.1, () => !yours.current && choose(1, words.current[1]));
    }, "-35% 0px -35% 0px");
    return () => {
      off();
      wait?.kill();
    };
  }, []);

  const pill = "inline-flex items-center gap-[0.22em] rounded-full border-[max(2px,0.035em)] border-ink px-[0.36em] pb-[0.06em] align-baseline leading-[1.02] transition-[background-color,color] duration-500";
  return (
    <section ref={root} id="pick" aria-label={pick.label} className="relative z-10 px-2 pt-[clamp(5rem,11vw,9rem)] lg:px-3">
      <div ref={panel} data-tone="dark" className="relative flex min-h-[calc(100svh-1rem)] flex-col justify-between gap-12 overflow-hidden rounded-[22px] p-[clamp(1.25rem,2.6vw,2.5rem)] text-ink [--focus:var(--color-ink)] lg:rounded-[30px]" style={START}>
        <div ref={flood} className="absolute inset-0" style={START} />

        <p className="relative text-[clamp(1.75rem,0.6rem+6.2vw,4rem)] font-[540] leading-[1.24] tracking-[-0.04em] [font-variation-settings:'wdth'_104] lg:text-[clamp(3rem,5.35vw,6.4rem)]">
          {pick.run}{" "}
          <button type="button" className={`${pill} hover:bg-ink/10`} data-cursor={c.ui.cursor.change} onClick={() => ((yours.current = true), setSize(size === "small" ? "large" : "small"))}>
            {sizes[size].who}
            <svg viewBox="0 0 24 24" className="size-[0.5em] shrink-0 transition-transform duration-500 ease-[var(--ease-expo)]" style={{ transform: size === "small" ? "none" : "rotate(180deg)" }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 20V5M8 5 3.5 9.5M8 5l4.5 4.5M16 4v15M16 19l-4.5-4.5M16 19l4.5-4.5" />
            </svg>
            <span className="sr-only">{pick.change}</span>
          </button>{" "}
          {pick.need} <br className="max-lg:hidden" />
          {plans.map((p, i) => (
            <span key={p.id}>
              <button
                ref={(n) => {
                  words.current[i] = n;
                }}
                type="button"
                aria-pressed={i <= plan}
                onClick={(e) => tap(i, e.currentTarget)}
                className={`${pill} ${i <= plan ? "bg-ink" : "hover:bg-ink/10"}`}
                style={i <= plan ? { color: plans[plan].fill } : undefined}
              >
                {i > 0 && <span className={`transition-[rotate] duration-500 ease-[var(--ease-expo)] ${i <= plan ? "" : "rotate-90"}`}>+</span>}
                {p.need}
              </button>
              {i < 2 ? " " : ""}
            </span>
          ))}
        </p>

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="sr-only" aria-live="polite">
            {fill(pick.thats, { name: plans[plan].name, what: plans[plan].what })}
          </p>
          <div aria-hidden="true" className="-ml-[0.04em] grid text-[clamp(7rem,27vw,25rem)] font-[600] leading-[0.8] tracking-[-0.05em] [font-variation-settings:'wdth'_106]">
            {plans.map((p, i) => (
              <span key={p.id} className="flex w-max overflow-hidden pr-[0.06em] [grid-area:1/1]">
                {[...p.name].map((l, j) => (
                  <span
                    key={j}
                    className="block transition-transform duration-[800ms] ease-[var(--ease-expo)]"
                    style={{ transform: `translateY(${i === plan ? 0 : i < plan ? -108 : 108}%)`, transitionDelay: `${j * 45 + (i === plan ? 120 : 0)}ms` } as CSSProperties}
                  >
                    {l}
                  </span>
                ))}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:flex-col lg:items-end lg:pb-3 lg:text-right">
            <p className="text-[1.0625rem] font-medium leading-snug lg:text-[1.25rem]">
              {sizes[size].line}
              <span className="block opacity-75">{plans[plan].billing}.</span>
            </p>
            <PillLink href={planMail(c, plans[plan], size)} label={pick.quote} variant="ink" data-cursor={c.ui.cursor.write} />
          </div>
        </div>
      </div>
    </section>
  );
}
