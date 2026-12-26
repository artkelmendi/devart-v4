"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ClientLogo } from "@/components/ui/ClientLogo";
import type { assurances } from "@/content/plans";
import { fill } from "@/content/copy";
import { useLang } from "@/components/Lang";

/**
 * Why it's safe to pick, in four short lines of large type. Each line opens in the middle to make
 * room for a small picture that acts it out: a signature, two people talking, a key that turns,
 * one panel becoming three. Pointing at a line (or tapping it) plays it again. Under them, the
 * sites already running, each logo a link to the live site.
 */
type Id = (typeof assurances)[number]["id"];
const FILL: Record<Id, string> = { sign: "var(--solo)", talk: "var(--duo)", key: "var(--trio)", grow: "var(--solo)" };

export function Assurance() {
  const { c } = useLang();
  const { safe } = c.ui.plans;
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      q<HTMLElement>("[data-line]").forEach((line) => {
        const l = gsap.utils.selector(line);
        gsap
          .timeline({ scrollTrigger: { trigger: line, start: "top 88%", once: true } })
          .from(l("[data-word]"), { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0)
          // the words part to let the picture in
          .from(l("[data-capsule]"), { width: 0, marginInline: 0, duration: 1.1, ease: "expo.inOut" }, 0.1)
          .add(act(line), 0.75);
      });
      gsap.from(q("[data-logo]"), { autoAlpha: 0, y: 18, duration: 1, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: q("[data-logos]")[0], start: "top 90%", once: true } });
    },
    { scope: root },
  );

  const again = contextSafe((line: HTMLElement) => {
    if (prefersReducedMotion() || line.dataset.busy) return;
    line.dataset.busy = "true";
    act(line).then(() => delete line.dataset.busy);
  });

  return (
    <section ref={root} id="safe" aria-label={safe.label} className="relative z-10 pt-[var(--section-y)]">
      <div className="shell">
        <ul className="[--signal-x:0.965]" data-signal="0.5" data-signal-spread="12">
          {c.plans.assurances.map((a) => (
            <li
              key={a.id}
              data-line={a.id}
              onPointerEnter={(e) => again(e.currentTarget)}
              className="w-max max-w-full py-[0.09em] text-[clamp(2.2rem,11.6vw,4rem)] font-[560] leading-[1] tracking-[-0.045em] [font-variation-settings:'wdth'_104] max-md:mb-[0.42em] md:text-[clamp(3.4rem,7.5vw,8.2rem)]"
            >
              <span className="flex items-center max-md:flex-wrap">
                <span data-words="" className="inline-block overflow-hidden pb-[0.12em] whitespace-nowrap">
                  <span data-word="" className="inline-block">
                    {a.before}
                  </span>
                </span>
                <span data-capsule="" className="mx-[0.2em] block h-[0.74em] w-[1.75em] shrink-0 overflow-hidden rounded-full max-md:mr-0" style={{ background: FILL[a.id] }} aria-hidden="true">
                  <Picture id={a.id} />
                </span>
                <span className="sr-only"> </span>
                <span data-words="" className="inline-block overflow-hidden pb-[0.12em] whitespace-nowrap max-md:w-full">
                  <span data-word="" className="inline-block">
                    {a.after}
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div data-logos="" className="mt-[clamp(4rem,8vw,7rem)] [--signal-x:0.965]" data-signal="0.5" data-signal-spread="10">
          <p className="text-label text-mute">{safe.sites}</p>
          <ul className="mt-6 grid grid-cols-2 items-center gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
            {c.projects.map((p) => (
              <li key={p.slug} data-logo="">
                <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex text-ivory/50 transition-colors duration-300 hover:text-ivory" data-cursor={c.ui.cursor.visit} aria-label={fill(safe.live, { name: p.name })}>
                  <ClientLogo p={p} size="1.2rem" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** the four pictures, at rest: ink on the capsule's colour, 175 × 74 */
function Picture({ id }: { id: Id }) {
  const ink = { fill: "none", stroke: "var(--ink-type)", strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 175 74" className="block h-full w-[1.75em] [--ink-type:#0d0c0a]">
      {id === "sign" && <path data-pen="" pathLength={1} d="M28 50C36 26 47 14 51 22s-9 32 0 30 12-26 21-26 0 25 10 25 11-19 20-19 3 17 13 15 13-10 33-13" {...ink} />}
      {id === "talk" && (
        <g fill="var(--ink-type)">
          <path data-say="0" d="M34 15h38a13 13 0 0 1 0 26H46L30 52l1-12a13 13 0 0 1 3-25z" />
          <path data-say="1" d="M104 27h38a13 13 0 0 1 3 25l1 12-16-11h-26a13 13 0 0 1 0-26z" fill="none" stroke="var(--ink-type)" strokeWidth="6" strokeLinejoin="round" />
        </g>
      )}
      {id === "key" && (
        <g data-key="" {...ink}>
          <circle cx="50" cy="37" r="14" />
          <path d="M64 37h68M112 37v13M128 37v16" />
        </g>
      )}
      {id === "grow" && (
        <g>
          <rect data-grow="1" x="59" width="116" height="74" fill="var(--duo)" stroke="var(--ink-type)" strokeWidth="5" />
          <rect data-grow="2" x="117" width="62" height="74" fill="var(--trio)" stroke="var(--ink-type)" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}

/** play one line's picture; every act ends as it began */
function act(line: HTMLElement) {
  const q = gsap.utils.selector(line);
  const t = gsap.timeline();
  const id = line.dataset.line as Id;
  if (id === "sign") t.fromTo(q("[data-pen]"), { strokeDasharray: 1.02, strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" });
  if (id === "talk")
    t.fromTo(q("[data-say='0']"), { scale: 0, transformOrigin: "10% 100%" }, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 0).fromTo(
      q("[data-say='1']"),
      { scale: 0, transformOrigin: "90% 100%" },
      { scale: 1, duration: 0.6, ease: "back.out(2)" },
      0.45,
    );
  if (id === "key")
    t.fromTo(q("[data-key]"), { x: -150, scaleY: 1, svgOrigin: "87 37" }, { x: 0, duration: 0.75, ease: "expo.out" })
      .to(q("[data-key]"), { scaleY: -1, duration: 0.4, ease: "power2.inOut" }, 0.7)
      .to(q("[data-key]"), { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 1.3);
  if (id === "grow") t.fromTo(q("[data-grow]"), { x: 130 }, { x: 0, duration: 0.8, stagger: 0.38, ease: "expo.inOut" });
  return t;
}
