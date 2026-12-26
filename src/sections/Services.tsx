"use client";

import type { ComponentType } from "react";
import { useLang } from "@/components/Lang";
import { fill } from "@/content/copy";
import { StackCards } from "@/components/motion/StackCards";
import { TextReveal } from "@/components/motion/TextReveal";
import { KineticDemo } from "@/components/demos/KineticDemo";
import { RoundTripDemo } from "@/components/demos/RoundTripDemo";
import { BrowserDemo } from "@/components/demos/BrowserDemo";
import { CarrierDemo } from "@/components/demos/CarrierDemo";
import { type Service, type ServiceDemo, type ServiceTheme } from "@/content/services";

const DEMOS: Record<ServiceDemo, ComponentType> = {
  kinetic: KineticDemo,
  roundtrip: RoundTripDemo,
  browser: BrowserDemo,
  carrier: CarrierDemo,
};

// `dark`: the card keeps its colours on the light theme (ice and cobalt are fields, not ground);
// the ivory and ink cards trade places with the page instead
const THEMES: Record<ServiceTheme, { card: string; soft: string; chip: string; dark?: true }> = {
  accent: { card: "bg-accent text-ink", soft: "text-ink/75", chip: "border-ink/25", dark: true },
  // deep ice (cobalt): ivory/80 keeps the body copy above 4.5:1
  deep: { card: "bg-accent-deep text-ivory", soft: "text-ivory/80", chip: "border-ivory/30", dark: true },
  ivory: { card: "bg-ivory text-ink", soft: "text-ink/70", chip: "border-ink/20" },
  ink: { card: "bg-ink-2 text-ivory border border-ivory/10", soft: "text-stone", chip: "border-ivory/20" },
};

function ServiceCard({ s }: { s: Service }) {
  const t = THEMES[s.theme];
  const Demo = DEMOS[s.demo];
  const { ui } = useLang().c;
  return (
    <article
      className={`grid min-h-[min(80svh,46rem)] gap-8 overflow-hidden rounded-[16px] p-[clamp(1.25rem,3vw,3rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-14 ${t.card}`}
      aria-labelledby={`svc-${s.id}`}
      data-tone={t.dark ? "dark" : undefined}
    >
      {/* min-w-0: the demo's code block must scroll inside its column, not widen the grid */}
      <div className="flex min-w-0 flex-col justify-between gap-10">
        <div>
          <h3
            id={`svc-${s.id}`}
            className="font-[560] leading-[0.95] tracking-[-0.035em]"
            style={{ fontSize: "clamp(2.4rem, 1.2rem + 3.6vw, 4.75rem)", fontVariationSettings: '"wdth" 108' }}
          >
            {s.title}
          </h3>
          <p className="type-lead mt-4 max-w-[18em]">{s.line}</p>
        </div>
        <div>
          <p className={`max-w-[44ch] ${t.soft}`}>{s.body}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={fill(ui.services.includes, { name: s.title })}>
            {s.points.map((p, i) => (
              <li key={i} data-pill="" className={`rounded-full border px-3.5 py-1.5 text-label ${t.chip}`}>
                <span className="block">{p}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-8 text-label ${t.soft}`}>{s.note ?? ui.services.note}</p>
        </div>
      </div>
      <div className="min-h-[18rem] min-w-0">
        <Demo />
      </div>
    </article>
  );
}

export function Services() {
  const { services, ui } = useLang().c;
  return (
    <section id="services" className="relative z-10 pb-[var(--section-y)]">
      <div className="shell max-md:[--signal-spread:6] max-md:[--signal-x:0.97]" data-signal="0.72" data-signal-at="0.2">
        {/* signal waypoint in the gap between heading and intro, so the line never crosses the copy */}
        <div className="mb-[clamp(2.5rem,6vw,5rem)] grid gap-6 md:grid-cols-12 md:items-end" data-signal="0.58" data-signal-at="0.5">
          <TextReveal as="h2" className="type-h2 md:col-span-7">
            {ui.services.title}
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:justify-self-end" delay={0.1}>
            {ui.services.lead}
          </TextReveal>
        </div>
        <StackCards>
          {services.map((s) => (
            <ServiceCard key={s.id} s={s} />
          ))}
        </StackCards>
      </div>
    </section>
  );
}
