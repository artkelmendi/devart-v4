"use client";

import { useLang } from "@/components/Lang";
import { ScrollHighlight } from "@/components/motion/ScrollHighlight";
import { TextReveal } from "@/components/motion/TextReveal";
import { ThemeTo } from "@/components/ui/ThemeTo";

export function About() {
  const { c } = useLang();
  return (
    <section id="about" data-signal="0.9" data-signal-spread="40" className="relative z-10 py-[var(--section-y)] max-md:[--signal-spread:6] max-md:[--signal-x:0.97]">
      <div className="shell">
        <h2 className="sr-only">{c.ui.about.title}</h2>
        <ScrollHighlight className="type-lead max-w-[27em] text-ivory">{c.site.about}</ScrollHighlight>
        <dl className="mt-[clamp(3rem,7vw,6rem)] grid max-w-[64rem] gap-x-12 gap-y-10 md:grid-cols-2">
          {c.site.aboutFacts.map((f) => (
            <div key={f.theme}>
              <dt className="mb-2 flex items-center gap-1 font-medium text-ivory">
                {f.k}
                <ThemeTo to={f.theme} />
              </dt>
              <TextReveal as="dd" by="lines" className="max-w-[40ch] text-stone">
                {f.v}
              </TextReveal>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
