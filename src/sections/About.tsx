import { ScrollHighlight } from "@/components/motion/ScrollHighlight";
import { TextReveal } from "@/components/motion/TextReveal";
import { site } from "@/content/site";

export function About() {
  return (
    <section id="about" data-signal="0.9" data-signal-spread="40" className="relative z-10 py-[var(--section-y)]">
      <div className="shell">
        <h2 className="sr-only">About</h2>
        <ScrollHighlight className="type-lead max-w-[27em] text-ivory">{site.about}</ScrollHighlight>
        <dl className="mt-[clamp(3rem,7vw,6rem)] grid max-w-[64rem] gap-x-12 gap-y-10 md:grid-cols-2">
          {site.aboutFacts.map((f) => (
            <div key={f.k} className="border-t border-ivory/12 pt-5">
              <dt className="mb-2 font-medium text-ivory">{f.k}</dt>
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
