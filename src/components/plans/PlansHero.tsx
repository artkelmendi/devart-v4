"use client";

import { useLang } from "@/components/Lang";
import { PlansTitle, PLANS_HERO_POS } from "@/components/plans/PlansTitle";

/** the title and its line at the top of the plans page (also the last picture of the studio page's way in) */
export function PlansHero({ heading = true }: { heading?: boolean }) {
  const { heroLine } = useLang().c.plans;
  return (
    <div data-hero="" className={PLANS_HERO_POS}>
      <PlansTitle data-hero-title="" heading={heading} />
      <div data-hero-copy="" className="mt-[clamp(1.25rem,3.4svh,2.5rem)] max-w-[30ch] lg:max-w-[26ch]">
        <p className="text-[clamp(1.1rem,0.95rem+0.6vw,1.45rem)] leading-[1.35] text-stone [text-wrap:balance]">{heroLine}</p>
      </div>
    </div>
  );
}

/** the box the panels stand in: ink type on colour, the same in both themes */
export const STEPS_BOX = "absolute inset-2 z-30 overflow-clip rounded-[22px] text-ink [--focus:var(--color-ink)] lg:inset-3 lg:rounded-[30px]";
export const STEP = "absolute overflow-hidden rounded-[22px] lg:rounded-[30px]";
