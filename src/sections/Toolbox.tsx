import { Marquee } from "@/components/motion/Marquee";
import { TextReveal } from "@/components/motion/TextReveal";
import { toolRows } from "@/content/tools";
import { easeGradient } from "@/lib/ease";

const EDGES = easeGradient("linear", "to right", [
  ["rgba(0,0,0,0)", "0%"],
  ["#000", "12%"],
  ["#000", "88%"],
  ["rgba(0,0,0,0)", "100%"],
]);

export function Toolbox() {
  return (
    <section id="toolbox" data-signal="0.28" data-signal-spread="64" className="relative z-10 py-[var(--section-y)]">
      <div className="shell mb-[clamp(2.5rem,5vw,4.5rem)] grid gap-6 md:grid-cols-12 md:items-end">
        <TextReveal as="h2" className="type-h2 md:col-span-7">
          The toolbox
        </TextReveal>
        <TextReveal as="p" className="max-w-[36ch] text-stone md:col-span-5 md:justify-self-end" delay={0.1}>
          From registers to rendering: what I reach for by day and by night.
        </TextReveal>
      </div>
      <div className="space-y-5" style={{ WebkitMaskImage: EDGES, maskImage: EDGES }}>
        {toolRows.map((row, r) => (
          <div key={row.label}>
            <h3 className="sr-only">{row.label}</h3>
            <Marquee speed={r ? 34 : 44} reverse={r === 1} className="py-3">
              {row.tools.map((t) => (
                <span
                  key={t.name}
                  className="group inline-flex items-center gap-3.5 text-[clamp(1.25rem,0.9rem+1.2vw,2rem)] font-[480] tracking-[-0.02em] text-ivory/55 transition-colors duration-300 hover:text-ivory"
                >
                  <svg viewBox="0 0 24 24" className="size-[1.15em] fill-current transition-colors duration-300 group-hover:text-accent" aria-hidden="true">
                    <path d={t.icon.path} />
                  </svg>
                  {t.name}
                </span>
              ))}
            </Marquee>
          </div>
        ))}
      </div>
    </section>
  );
}
