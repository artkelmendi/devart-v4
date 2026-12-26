"use client";

import type { HTMLAttributes } from "react";
import { useLang } from "@/components/Lang";
import type { Lang } from "@/content/copy";

/**
 * "Website + Social + Video." — the plans page's title, in one place so the studio page's way out
 * (PlansOutro) can set it in exactly the spot the plans page shows it, and the cut between the two
 * pages can't be seen. Each line sits in its own clip, so it can rise into view (`data-line`).
 */
export const PLANS_HERO_POS = "absolute inset-x-[var(--gutter)] top-[calc(var(--nav-h)+7svh)] z-20 lg:top-[calc(var(--nav-h)+9svh)]";
// phones: as big as the longest line allows, "+ Social" or "+ Instagram"
const SIZE: Record<Lang, string> = { en: "text-[clamp(3.6rem,1rem+13vw,5.6rem)]", sq: "text-[clamp(2.4rem,12.6vw,5.6rem)]" };
const TYPE = "whitespace-nowrap font-[560] leading-[0.92] tracking-[-0.035em] [font-variation-settings:'wdth'_106] lg:text-[clamp(4rem,6.05vw,6.6rem)]";
// the clip reaches a little past the tight line box, so tall letters and the dot are never cut
const LINE = "-my-[0.08em] block overflow-hidden py-[0.08em] lg:inline-block";

export function PlansTitle({ heading = true, className = "", ...rest }: { heading?: boolean } & HTMLAttributes<HTMLElement>) {
  const Tag = heading ? "h1" : "p";
  const { lang, c } = useLang();
  const [site, social, video] = c.plans.list;
  return (
    <Tag className={`${SIZE[lang]} ${TYPE} ${className}`} {...rest}>
      <span className={LINE}>
        <span data-line="" className="inline-block">
          {site.word}
        </span>
      </span>{" "}
      <span className={LINE}>
        <span data-line="" className="inline-block">
          <span className="text-mute">+</span> {social.word}
        </span>
      </span>{" "}
      <span className={LINE}>
        <span data-line="" className="inline-block">
          <span className="text-mute">+</span> {video.word}
          <span data-title-dot="" className="ml-[0.06em] inline-block size-[0.17em] rounded-full bg-accent align-baseline" />
        </span>
      </span>
    </Tag>
  );
}
