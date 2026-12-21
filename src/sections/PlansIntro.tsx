"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { PillLink } from "@/components/ui/PillLink";
import { ArrowUpRight } from "@/components/ui/icons";
import { PlanMark } from "@/components/plans/PlanMark";
import { PlansWall } from "@/components/plans/PlansWall";
import { asset } from "@/lib/asset";
import { plans, intro } from "@/content/plans";
import { easeGradient } from "@/lib/ease";

// phones, then desktop
const WALL_MASK: [string, string] = [
  easeGradient("radial", "ellipse 110% 32% at 65% 62%", [["#000", "22%"], ["rgba(0,0,0,0.45)", "58%"], ["rgba(0,0,0,0)", "88%"]]),
  easeGradient("radial", "ellipse 46% 52% at 74% 48%", [["#000", "18%"], ["rgba(0,0,0,0.45)", "56%"], ["rgba(0,0,0,0)", "90%"]]),
];

/**
 * The plans, briefly, on the studio page: a short introduction and the three plans as cards in
 * their own colours, stepping up (each one the one before it plus one more thing), over the
 * drifting wall of the example shop's work (PlansWall, as on /plans); every row and the button leading to
 * /plans, where the details are. Links to /plans play the studio's way out (PlansOutro).
 * Copy lives in content/plans.ts (`intro`, `plans`).
 */
export function PlansIntro() {
  const root = useRef<HTMLElement>(null);
  const href = asset("/plans/");

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-plan-row]", {
        y: 40,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-plan-rows]", start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="plans" className="relative z-10 pb-[var(--section-y)]">
      {/* behind: what the plans make, Esenca's posts, packs and banners drifting on a tilted plane */}
      <PlansWall
        className="absolute inset-0"
        // clear behind the cards, closed at the top and bottom so it meets the sections around it
        mask={WALL_MASK}
      />
      <div
        className="shell grid gap-y-10 pt-[var(--section-y)] [--signal-x:0.955] md:grid-cols-12 md:gap-x-6 md:[--signal-x:0.5]"
        data-signal="0.5"
        data-signal-at="0.5"
        data-signal-spread="12"
      >
        <div className="md:col-span-5">
          <TextReveal as="h2" className="type-h2">
            {intro.title}
          </TextReveal>
          <TextReveal as="p" className="mt-6 max-w-[40ch] text-stone" delay={0.1}>
            {intro.body}
          </TextReveal>
          <div className="mt-9 max-md:hidden">
            <PillLink href={href} label={intro.cta} />
            <p className="mt-3 text-caption text-mute">{intro.note}</p>
          </div>
        </div>

        {/* the plans as cards in their own colours, stepping up: each the one before it plus one more */}
        <ol data-plan-rows="" className="flex flex-col gap-3 self-end max-md:mr-5 md:col-span-5 md:col-start-8">
          {plans.map((p, i) => (
            <li key={p.id} data-plan-row="" style={{ "--tint": p.color, marginLeft: `calc(${2 - i} * var(--step))` } as CSSProperties} className="[--step:0px] lg:[--step:1.75rem]">
              <a
                href={href}
                className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 overflow-hidden rounded-[18px] border p-5 transition-[translate,border-color] duration-700 ease-[var(--ease-expo)] hover:-translate-x-1.5 md:p-6"
                style={{
                  background: "color-mix(in oklab, var(--tint) 13%, var(--color-ink-2))",
                  borderColor: "color-mix(in oklab, var(--tint) 32%, transparent)",
                }}
              >
                <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span
                    className="text-[clamp(1.6rem,1.2rem+1.2vw,2.25rem)] font-[560] leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_106]"
                    style={{ color: p.color }}
                  >
                    {p.name}
                  </span>
                  <PlanMark n={i + 1} color={p.color} className="text-note" />
                  <span className="rounded-full bg-[var(--tint)] px-2.5 py-1 text-micro font-[560] leading-none text-ink">
                    {i === 0 ? p.what : `+ ${p.word}`}
                  </span>
                </span>
                <span className="col-start-2 row-span-2 grid size-11 place-items-center rounded-full bg-[var(--tint)] text-ink transition-transform duration-700 ease-[var(--ease-expo)] group-hover:rotate-45">
                  <ArrowUpRight className="size-4" />
                </span>
                <span className="col-start-1 text-[1.0625rem] leading-snug text-ivory md:text-[1.1875rem]">{p.title}</span>
                <span className="sr-only">: see the plans</span>
              </a>
            </li>
          ))}
        </ol>

        <div className="md:hidden">
          <PillLink href={href} label={intro.cta} />
          <p className="mt-3 text-caption text-mute">{intro.note}</p>
        </div>
      </div>
    </section>
  );
}
