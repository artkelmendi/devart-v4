"use client";

import { useState } from "react";
import { ShaderCanvas } from "@/components/motion/ShaderCanvas";
import { TextReveal } from "@/components/motion/TextReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { RollText } from "@/components/motion/RollText";
import { Copy, Check, ArrowUpRight } from "@/components/ui/icons";
import { FIELD_FRAG } from "@/shaders/field";
import { site } from "@/content/site";
import { useLang } from "@/components/Lang";

// colours come straight from the CSS tokens (see lib/palette.ts); --field-* change with the theme
const FIELD_UNIFORMS = {
  uA: "--field-a",
  uB: "--field-b",
  uC: "--field-c",
} as const;

/**
 * The closing call: a big email link over the contour field. Other pages pass their own words
 * and the mailto (the plans page fills in the visitor's size).
 * `landing`: this follows the dive (sections/Dive.tsx), whose last pixel lands here. The section
 * is pulled up under it, and the title's full stop is a real ice pixel, [data-land].
 */
export function Contact({
  id = "contact",
  title: ownTitle,
  lead: ownLead,
  mail = `mailto:${site.email}`,
  landing = false,
}: { id?: string; title?: string; lead?: string; mail?: string; landing?: boolean } = {}) {
  const { contact, cursor } = useLang().c.ui;
  const title = ownTitle ?? contact.title;
  const lead = ownLead ?? contact.lead;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = mail;
    }
  };

  return (
    <section
      id={id}
      // clipped sideways: while the landing pixel is wider than the screen, a phone would take it for
      // a wider page and everything would be measured again mid-swipe
      className={`relative z-10 ${landing ? "-mt-[100lvh] overflow-x-clip motion-reduce:mt-0" : ""}`}
      data-signal="0.5"
      data-signal-at="0.15"
    >
      <div className="absolute inset-0 overflow-hidden" data-no-pulse="">
        <ShaderCanvas fragment={FIELD_FRAG} uniforms={FIELD_UNIFORMS} dprCap={1} />
      </div>
      <div className="shell relative flex min-h-[100svh] flex-col justify-center gap-[clamp(2.5rem,6svh,4.5rem)] py-[var(--section-y)]">
        {landing ? (
          // no reveal of its own: the landing pixel uncovers it. z-10 so the pixel covers the rest
          <h2 data-words="" className="type-display relative z-10 max-w-[13ch]">
            {title.slice(0, title.lastIndexOf(" ") + 1)}
            <span className="whitespace-nowrap">
              {title.slice(title.lastIndexOf(" ") + 1, -1)}
              <span className="sr-only">.</span>
              <span data-land="" aria-hidden="true" className="pointer-events-none relative ml-[0.055em] inline-block size-[0.165em] bg-accent" />
            </span>
          </h2>
        ) : (
          <TextReveal as="h2" by="lines" className="type-display max-w-[13ch]">
            {title}
          </TextReveal>
        )}
        <TextReveal as="p" className="type-lead max-w-[30ch] text-stone" delay={0.15}>
          {lead}
        </TextReveal>

        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic strength={0.12}>
              <a
                href={mail}
                data-cursor={cursor.write}
                className="roll-host group inline-flex items-center gap-4 border-b border-ivory/30 pb-2 font-[520] tracking-[-0.03em] transition-colors hover:border-accent hover:text-accent"
                style={{ fontSize: "clamp(1.6rem, 0.8rem + 3.4vw, 4rem)", fontVariationSettings: '"wdth" 104' }}
              >
                <RollText text={site.email} />
                <ArrowUpRight className="size-[0.6em] transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={copy}
              data-pill=""
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-ivory/25 px-4 text-label text-stone transition-colors hover:border-ivory hover:text-ivory"
              aria-live="polite"
            >
              {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
              <span>{copied ? contact.copied : contact.copy}</span>
            </button>
          </div>
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-stone">
            {site.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="roll-host inline-flex items-center gap-1.5 hover:text-ivory">
                  <RollText text={s.label} />
                  <ArrowUpRight className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
