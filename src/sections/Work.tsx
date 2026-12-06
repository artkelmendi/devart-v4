"use client";

import { useRef } from "react";
import { ShaderImage } from "@/components/motion/ShaderImage";
import { TextReveal } from "@/components/motion/TextReveal";
import { ArrowUpRight } from "@/components/ui/icons";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { asset } from "@/lib/asset";
import { projects, phoneScreen } from "@/content/projects";
import { PhoneMock } from "@/components/ui/PhoneMock";

/**
 * Selected work. Desktop (≥1024px): the gallery pins and scrolls sideways with the
 * vertical scroll; phones parallax over the desktop shots. Smaller screens: a vertical list.
 */
export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const pin = el.querySelector<HTMLElement>("[data-pin]")!;
      const track = el.querySelector<HTMLElement>("[data-track]")!;
      const bar = el.querySelector<HTMLElement>("[data-progress]")!;
      const counter = el.querySelector<HTMLElement>("[data-counter]")!;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        const scrollTween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`;
              const i = Math.min(projects.length, Math.floor(self.progress * projects.length) + 1);
              counter.textContent = String(i).padStart(2, "0");
            },
          },
        });
        // phones drift against the travel direction for depth
        gsap.utils.toArray<HTMLElement>("[data-phone]", el).forEach((ph) => {
          gsap.fromTo(
            ph,
            { xPercent: 40 },
            {
              xPercent: -40,
              ease: "none",
              scrollTrigger: { trigger: ph, containerAnimation: scrollTween, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });

      if (!prefersReducedMotion()) {
        mm.add("(max-width: 1023px)", () => {
          gsap.utils.toArray<HTMLElement>("[data-panel]", el).forEach((p) =>
            gsap.from(p, { y: 60, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 88%", once: true } }),
          );
        });
      }
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="relative z-10">
      <div className="shell pt-[var(--section-y)] pb-[clamp(2.5rem,5vw,4rem)]" data-signal="0.86" data-signal-spread="54">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <TextReveal as="h2" className="type-h2 md:col-span-7">
            Selected work
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:justify-self-end" delay={0.1}>
            Seven recent builds for businesses, from a blueberry farm to a pool builder.
          </TextReveal>
        </div>
      </div>

      <div data-pin="" className="relative lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:overflow-hidden">
        <div data-track="" className="flex flex-col gap-16 px-[var(--gutter)] lg:w-max lg:flex-row lg:items-start lg:gap-[5vw] lg:pr-[12vw]">
          {projects.map((p) => (
            <article
              key={p.slug}
              data-panel=""
              className="relative w-full lg:w-[min(60vw,calc((100svh-15rem)*1.6))]"
              aria-labelledby={`work-${p.slug}`}
            >
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                data-cursor="Visit"
                className="group relative block"
                aria-label={`Visit ${p.name} (opens in a new tab)`}
              >
                <ShaderImage
                  src={asset(`/work/${p.slug}.jpg`)}
                  alt={`${p.name} website, home page`}
                  className="aspect-[16/10] rounded-[14px] border border-ivory/10 bg-ink-2"
                />
                <div data-phone="" className="absolute -bottom-8 right-[5%] hidden w-[19%] drop-shadow-[0_28px_36px_rgba(0,0,0,0.6)] lg:block">
                  <PhoneMock screens={[phoneScreen(p)]} />
                </div>
              </a>
              <div className="mt-6 flex flex-wrap items-start justify-between gap-x-10 gap-y-3 lg:mt-14">
                <div>
                  <h3 id={`work-${p.slug}`} className="type-h3">
                    <a href={p.url} target="_blank" rel="noreferrer" className="roll-host inline-flex items-center gap-2 hover:text-accent">
                      {p.name}
                      <ArrowUpRight className="size-[0.7em] opacity-60" />
                    </a>
                  </h3>
                  <p className="mt-1 text-mute">{p.client}</p>
                </div>
                <div className="max-w-[40ch]">
                  <p className="text-stone">{p.summary}</p>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Highlights">
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full border border-ivory/15 px-3 py-1 text-[0.8rem] text-stone">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-[clamp(1rem,3vh,2rem)] hidden items-center gap-5 lg:flex" aria-hidden="true">
          <span className="font-mono text-[0.8rem] tabular-nums text-stone">
            <span data-counter="">01</span> / {String(projects.length).padStart(2, "0")}
          </span>
          <span className="relative h-px flex-1 bg-ivory/12">
            <span data-progress="" className="absolute inset-0 origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </span>
        </div>
      </div>
    </section>
  );
}
