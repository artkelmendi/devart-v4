"use client";

import { useRef, type ReactNode } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { RollText } from "@/components/motion/RollText";
import { ArrowUp, ArrowUpRight } from "@/components/ui/icons";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

/**
 * Footer: where the signal path ends. A plain index (the studio, sections, every site,
 * contact) sits above the wordmark. The wordmark starts as an outline and fills from the
 * baseline up over the last stretch of scroll, an ice scan line riding the fill edge, so the
 * page "finishes receiving" as you reach the bottom. The signal line lands in its dot.
 */
export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const wrap = el.querySelector<HTMLElement>("[data-wm]")!;
      const fill = el.querySelector<HTMLElement>("[data-fill]")!;
      const scan = el.querySelector<HTMLElement>("[data-scan]")!;
      if (prefersReducedMotion()) {
        gsap.set(fill, { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(scan, { autoAlpha: 0 });
        return;
      }
      gsap
        .timeline({ scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom bottom", scrub: 0.5 } })
        .fromTo(fill, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 }, 0)
        .fromTo(scan, { top: "100%", autoAlpha: 1 }, { top: "0%", ease: "none", duration: 1 }, 0)
        .to(scan, { autoAlpha: 0, duration: 0.06 }, 0.94);
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative z-10 pt-[clamp(3.5rem,8vw,6.5rem)] pb-[clamp(1rem,2vw,1.5rem)]">
      <div className="shell">
        {/* the signal line drops through the empty column after the studio line (below lg, down
            the right margin) on its way to the dot */}
        <div
          className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ivory/10 pt-10 [--signal-x:0.935] md:grid-cols-3 lg:grid-cols-12 lg:[--signal-x:0.39]"
          data-signal="0.39"
          data-signal-spread="14"
        >
          <div className="col-span-2 md:col-span-3 lg:col-span-4">
            <p className="max-w-[32ch] text-stone">{site.aboutFacts[1].v}</p>
            <p className="mt-6 inline-flex items-center gap-2.5 text-[0.875rem] text-mute">
              <span className="relative inline-flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {site.hero.status}
            </p>
          </div>

          <Column title="Index" className="lg:col-span-2 lg:col-start-6">
            {site.nav.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(n.href);
                  }}
                  className="roll-host inline-block hover:text-ivory"
                >
                  <RollText text={n.label} />
                </a>
              </li>
            ))}
          </Column>

          <Column title="Sites" className="lg:col-span-3">
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={p.url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 hover:text-ivory">
                  {p.name}
                  <ArrowUpRight className="size-3.5 opacity-50 transition duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </Column>

          <Column title="Contact" className="lg:col-span-2">
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-ivory">
                {site.email}
              </a>
            </li>
            {site.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 hover:text-ivory">
                  {s.label}
                  <ArrowUpRight className="size-3.5 opacity-50 transition duration-500 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </Column>
        </div>

        {/* outline underneath, solid copy on top revealed from the baseline up */}
        <div data-wm="" className="relative mt-[clamp(3rem,8vw,6rem)]">
          <Wordmark title="devart." outline className="block h-auto w-full text-ivory/30" dotProps={{ "data-signal-end": "" }} />
          <div data-fill="" aria-hidden="true" className="absolute inset-0" style={{ clipPath: "inset(100% 0% 0% 0%)" }}>
            <Wordmark title="" className="block h-auto w-full text-ivory" />
          </div>
          <span
            data-scan=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-px opacity-0"
            style={{ top: "100%", background: "linear-gradient(90deg, transparent, var(--color-accent) 12%, var(--color-accent) 88%, transparent)" }}
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-6 text-[0.875rem] text-mute">
          <span>
            © {new Date().getFullYear()} {site.person}
          </span>
          <button type="button" onClick={() => scrollToTarget(0)} className="roll-host inline-flex items-center gap-1.5 hover:text-ivory">
            <RollText text="Back to top" />
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="text-[0.8rem] text-mute">{title}</h2>
      <ul className="mt-4 space-y-2 text-[0.95rem] text-stone">{children}</ul>
    </div>
  );
}
