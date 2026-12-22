import type { HTMLAttributes } from "react";

/**
 * "Website + Social + Video." — the plans page's title, in one place so the studio page's way out
 * (PlansOutro) can set it in exactly the spot the plans page shows it, and the cut between the two
 * pages can't be seen. Each line sits in its own clip, so it can rise into view (`data-line`).
 */
/** set by the studio page just before it leaves for /plans/: "1" when the page's first picture is already on screen, or the
 *  plan whose door was walked through ("solo", "duo", "trio"), whose colour then fills the screen */
export const ARRIVING = "devart:to-plans";

/**
 * Runs before the plans page first paints (inline, at the top of its body). It marks <html> with
 * data-enter, and the CSS in globals.css does the rest, so nothing waits for the page's scripts:
 *   "fresh"  a direct visit: the title, the words and the three steps rise by themselves
 *   "arrive" from the studio page, which already shows all of that: only the nav comes in
 *   "door"   through one of its doors: the plan's colour (--door) covers the screen until PlansStage
 *            is at that plan and lets it shrink into the plan's panel
 * The mark comes off by itself.
 */
export const ENTER_SCRIPT = `try{var d=document.documentElement,s=sessionStorage,a=s.getItem("${ARRIVING}");s.removeItem("${ARRIVING}");if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var o=/^(solo|duo|trio)$/.test(a);if(o)d.style.setProperty("--door","var(--"+a+")");d.dataset.enter=o?"door":a?"arrive":"fresh";d.dataset.enterNav="";setTimeout(function(){delete d.dataset.enter;delete d.dataset.enterNav},5000)}}catch(e){}`;

export const PLANS_HERO_POS = "absolute inset-x-[var(--gutter)] top-[calc(var(--nav-h)+7svh)] z-20 lg:top-[calc(var(--nav-h)+9svh)]";
const TYPE = "text-[clamp(3.6rem,1rem+13vw,5.6rem)] font-[560] leading-[0.92] tracking-[-0.035em] [font-variation-settings:'wdth'_106] lg:text-[clamp(4rem,6.05vw,6.6rem)]";
// the clip reaches a little past the tight line box, so tall letters and the dot are never cut
const LINE = "-my-[0.08em] block overflow-hidden py-[0.08em] lg:inline-block";

export function PlansTitle({ heading = true, className = "", ...rest }: { heading?: boolean } & HTMLAttributes<HTMLElement>) {
  const Tag = heading ? "h1" : "p";
  return (
    <Tag className={`${TYPE} ${className}`} {...rest}>
      <span className={LINE}>
        <span data-line="" className="inline-block">
          Website
        </span>
      </span>{" "}
      <span className={LINE}>
        <span data-line="" className="inline-block">
          <span className="text-mute">+</span> Social
        </span>
      </span>{" "}
      <span className={LINE}>
        <span data-line="" className="inline-block">
          <span className="text-mute">+</span> Video
          <span data-title-dot="" className="ml-[0.06em] inline-block size-[0.17em] rounded-full bg-accent align-baseline" />
        </span>
      </span>
    </Tag>
  );
}
