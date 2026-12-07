"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TextReveal } from "@/components/motion/TextReveal";
import { ArrowUpRight } from "@/components/ui/icons";
import { asset } from "@/lib/asset";
import { projects, type Project } from "@/content/projects";

/**
 * Work: every site in full. Each one is its whole 16:10 screen, resting on its hero; hover
 * one (or tab to it) and its page starts scrolling inside the screen (a four-screen capture
 * moved by a transform, not a video), and on leave it glides back up to the hero. Touch
 * screens can't hover, so there every screen stays on its hero.
 * Below each screen: the name in wide type, the client and tags, and a line on what was built.
 * Two staggered columns on desktop, two even columns on tablets, one on phones. Hovering a
 * site brings it forward and steps the rest back. Captures: /work/scroll.
 */
const END = -75; // the capture is four screens, 2.5x as tall as it is wide, in a 16:10 window
const DOWN = 9; // s to scroll from the hero to the bottom of the capture

export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // touch screens can't hover, so there the screens stay on their heroes
      if (prefersReducedMotion() || window.matchMedia("(hover: none)").matches) return;
      const screens = gsap.utils.toArray<HTMLElement>("[data-screen]", root.current);
      const offs: (() => void)[] = [];

      const players = screens.map((screen) => {
        const img = screen.querySelector<HTMLElement>("img")!;
        let tl: gsap.core.Timeline | null = null;
        const at = () => gsap.getProperty(img, "yPercent") as number;

        const play = () => {
          if (tl) return;
          gsap.killTweensOf(img);
          // down from wherever it is, then up and down again for as long as it stays active
          tl = gsap
            .timeline()
            .to(img, { yPercent: END, duration: Math.max(1.5, (DOWN * (at() - END)) / -END), ease: "sine.out" })
            .add(
              gsap
                .timeline({ repeat: -1 })
                .to(img, { yPercent: 0, duration: 2.4, ease: "power3.inOut" }, "+=1.2")
                .to(img, { yPercent: END, duration: DOWN, ease: "sine.inOut" }, "+=1"),
            );
          // ease into motion rather than jumping straight to full speed
          tl.timeScale(0);
          gsap.to(tl, { timeScale: 1, duration: 0.6, ease: "power1.out" });
        };
        const stop = () => {
          if (!tl) return;
          gsap.killTweensOf(tl);
          tl.kill();
          tl = null;
          gsap.to(img, { yPercent: 0, duration: 0.5 + (1.1 * -at()) / -END, ease: "power3.out" });
        };
        return { screen, play, stop };
      });

      players.forEach((p) => {
        const link = p.screen.closest("a")!;
        const enter = (e: PointerEvent) => e.pointerType === "mouse" && p.play();
        const focus = () => link.matches(":focus-visible") && p.play();
        link.addEventListener("pointerenter", enter);
        link.addEventListener("pointerleave", p.stop);
        link.addEventListener("focus", focus);
        link.addEventListener("blur", p.stop);
        offs.push(() => {
          link.removeEventListener("pointerenter", enter);
          link.removeEventListener("pointerleave", p.stop);
          link.removeEventListener("focus", focus);
          link.removeEventListener("blur", p.stop);
        });
      });
      return () => offs.forEach((off) => off());
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="work"
      className="relative z-10 pb-[var(--section-y)]"
    >
      {/* the signal runs straight down the middle: between the heading and the intro, then the
          gap between the two columns; on phones, down the right margin */}
      <div
        className="shell pt-[var(--section-y)] [--signal-x:0.955] md:[--signal-x:0.5]"
        data-signal="0.5"
        data-signal-at="0"
        data-signal-spread="12"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            Selected work
          </TextReveal>
          <TextReveal
            as="p"
            className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end"
            delay={0.1}
          >
            Eight recent builds for businesses, from a blueberry farm to a pool
            builder. Each one is running live below.
          </TextReveal>
        </div>

        <ol
          className="group/list mt-[clamp(2.5rem,6vw,5rem)] grid gap-x-6 gap-y-16 [--signal-x:0.955] md:grid-cols-2 md:[--signal-x:0.5] lg:gap-x-[clamp(3rem,6vw,6rem)] lg:gap-y-24 lg:pb-[14vw]"
          data-signal="0.5"
          data-signal-at="1"
          data-signal-spread="12"
        >
          {projects.map((p) => (
            <Item key={p.slug} p={p} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Item({ p }: { p: Project }) {
  return (
    // the right column sits lower, so the two columns read as a staggered spread, not a card grid
    <li className="transition-opacity duration-500 lg:group-hover/list:opacity-45 lg:hover:opacity-100! lg:even:translate-y-[38%]">
      <a
        href={p.url}
        target="_blank"
        rel="noreferrer"
        data-cursor="Visit"
        className="group block"
      >
        <div
          data-screen=""
          className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-ink-2 ring-1 ring-ivory/10 transition-[box-shadow,transform] duration-700 [transition-timing-function:var(--ease-expo)] group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_60px_-24px_rgba(0,0,0,0.9)] group-hover:ring-ivory/25"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(`/work/scroll/${p.slug}.webp`)}
            alt={`${p.name} website, home page`}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 top-0 block h-auto w-full max-w-none"
          />
        </div>

        <h3
          className="mt-6 font-[540] leading-[1] tracking-[-0.03em]"
          style={{
            fontSize: "clamp(1.75rem, 1rem + 2vw, 3rem)",
            fontVariationSettings: '"wdth" 106',
          }}
        >
          {p.name}
          <ArrowUpRight className="ml-2 inline size-[0.55em] -translate-y-[0.1em] opacity-40 transition duration-500 group-hover:-translate-y-[0.25em] group-hover:translate-x-1 group-hover:opacity-100" />
        </h3>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[0.875rem]">
          <span className="text-ivory/85">{p.client}</span>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-mute">
            {p.tags.join(" · ")}
          </span>
        </p>
        <p className="mt-3 max-w-[48ch] text-[0.95rem] leading-snug text-stone">
          {p.summary}
        </p>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </li>
  );
}
