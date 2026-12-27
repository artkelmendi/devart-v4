"use client";

import { useRef } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { ProximityText } from "@/components/motion/ProximityText";
import { ScrambleWords } from "@/components/motion/ScrambleWords";
import { PillLink, TextLink } from "@/components/ui/PillLink";
import { ArrowDown } from "@/components/ui/icons";
import { gsap, useGSAP, ScrollTrigger, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { BALL } from "@/lib/introMotion";
import { signal } from "@/lib/signal";
import { useLang } from "@/components/Lang";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { lang, c } = useLang();
  const { hero } = c.site;

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const wm = el.querySelector<SVGSVGElement>("[data-hero-wordmark]")!;
      const letters = Array.from(wm.querySelectorAll<SVGGElement>("[data-letter]"));
      const glyphs = letters.map((l) => l.querySelector("path")!);
      const lines = q<HTMLElement>("[data-hero-line]");
      const fades = q<HTMLElement>("[data-hero-fade]");
      const reduce = prefersReducedMotion();

      /* ---------- entrance: with the logo reveal it is CSS (COPY_CSS in lib/introMotion.ts); this is for coming in without it ---------- */
      const revealed = !!document.documentElement.dataset.intro;
      if (!reduce && !revealed && !intro.has("done")) {
        gsap.set(lines, { yPercent: 112 });
        gsap.set(fades, { autoAlpha: 0, y: 26, filter: "blur(10px)" });
      }

      /* ---------- the dot is a node on the signal line: it beats when a burst passes ---------- */
      const dotG = wm.querySelector<SVGGElement>("[data-dot]")!;
      const dotPath = dotG.querySelector("path")!;
      const offBeat = signal.on("node", (e) => {
        if (e.el !== dotG) return;
        gsap.fromTo(dotPath, { scale: 1.16 }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.45)", transformOrigin: "50% 50%", overwrite: true });
      });
      const offDone = intro.on("done", () => {
        if (reduce || revealed) return;
        gsap.to(lines, { yPercent: 0, duration: 1.35, stagger: 0.11, ease: "expo.out" });
        gsap.to(fades, {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.2,
          stagger: 0.08,
          delay: 0.25,
          ease: "expo.out",
          clearProps: "filter",
        });
      });

      if (reduce) return () => (offDone(), offBeat());

      /* ---------- scroll-out: letters drift apart at different speeds ---------- */
      const drift = [-60, -150, -95, -190, -120, -165];
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      letters.forEach((l, i) => tl.to(l, { y: drift[i], rotate: (i % 2 ? 1 : -1) * 2.5, ease: "none", transformOrigin: "50% 100%" }, 0));
      tl.to(q("[data-hero-copy]"), { y: -90, ease: "none" }, 0);

      /* ---------- magnetic letters: lift toward the cursor ---------- */
      let cleanupPointer = () => {};
      if (isFinePointer()) {
        const lifts = glyphs.map((g) => gsap.quickTo(g, "y", { duration: 0.8, ease: "power3.out" }));
        const move = (e: PointerEvent) => {
          const box = wm.getBoundingClientRect();
          const vy = Math.max(0, 1 - Math.abs(e.clientY - (box.top + box.height * 0.55)) / (box.height * 1.1));
          glyphs.forEach((g, i) => {
            const r = g.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const fall = Math.exp(-(dx * dx) / (2 * Math.pow(box.width * 0.07, 2)));
            lifts[i](-34 * fall * vy);
          });
        };
        const leave = () => lifts.forEach((to) => to(0));
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanupPointer = () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      }

      ScrollTrigger.refresh(true);
      return () => {
        offDone();
        offBeat();
        cleanupPointer();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-proximity-host=""
      className="relative z-10 flex min-h-[100svh] flex-col pt-[calc(var(--nav-h)+clamp(1.5rem,5svh,4rem))] pb-[clamp(1rem,3svh,2rem)]"
    >
      {/* signal line start (tablet/desktop): enters at the top of the page, in the gap beside the headline */}
      <span
        data-signal-origin=""
        data-signal-spread="6"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 hidden size-px md:block md:left-[82%] lg:left-[62%]"
      />
      {/* the copy's bottom edge is a waypoint, so the line drops clear of the text before it sweeps to the dot */}
      <div
        className="shell relative w-full [--signal-x:0.82] lg:[--signal-x:0.62]"
        data-hero-copy=""
        data-signal="0.62"
        data-signal-at="1"
        data-signal-spread="34"
      >
        {/* signal line start (phones): just under the buttons */}
        <span
          data-signal-origin=""
          data-signal-spread="4"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-[78%] size-px md:hidden"
        />
        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8">
          <div className="col-span-12 lg:col-span-8">
          <h1
            style={{
              fontSize: "clamp(2.5rem, 1rem + 4vw, 4.75rem)",
              lineHeight: 1,
              letterSpacing: "-0.03em",
              fontWeight: 560,
              fontVariationSettings: '"wdth" 106',
            }}
          >
            <span className="sr-only">
              {hero.lead} {hero.words.map((w) => w.slice(0, -1)).slice(0, -1).join(", ")} {c.ui.and} {hero.words[hero.words.length - 1]}
            </span>
            <span aria-hidden="true" className="block">
              <span className="block overflow-hidden pb-[0.06em]">
                <span data-hero-line="" className="block">
                  <ProximityText key={lang} text={hero.lead} />
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span data-hero-line="" className="block text-accent">
                  <ScrambleWords key={lang} words={hero.words} />
                </span>
              </span>
            </span>
          </h1>
          </div>

          <div className="col-span-12 md:col-span-8 lg:col-span-4 lg:pb-2">
            <p data-hero-fade="" className="max-w-[40ch] text-stone">
              {hero.intro}
            </p>
            <div data-hero-fade="" className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
              <PillLink href={hero.primary.href} label={hero.primary.label} />
              <TextLink href={hero.secondary.href} label={hero.secondary.label} icon={<ArrowDown className="size-[1.05em]" />} />
            </div>
          </div>
        </div>
      </div>

      <div className="shell mt-auto w-full pt-[clamp(2rem,6svh,4.5rem)]">
        <div className="relative w-full max-w-[150svh] [container-type:inline-size]">
          <Wordmark data-hero-wordmark="" title="devart." className="block h-auto w-full text-ivory" dotProps={{ "data-signal-node": "" }} />
          {/* the full stop while it is still a bouncing dot (lib/introMotion.ts); it ends exactly where the wordmark's own is */}
          <div data-ball-x="" aria-hidden="true" className="pointer-events-none absolute hidden aspect-square will-change-transform" style={BALL}>
            <div data-ball-y="" className="size-full will-change-transform">
              <div data-ball-s="" className="size-full origin-bottom rounded-full bg-accent will-change-transform" />
            </div>
          </div>
        </div>
        {/* right padding keeps the meta row clear of the signal line falling from the dot */}
        <div data-hero-fade="" className="mt-4 flex items-center justify-between gap-4 pr-[9%] text-label text-mute">
          <span className="inline-flex items-center gap-2.5">
            <span className="relative inline-flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {hero.status}
          </span>
          <span className="hidden sm:inline">{c.ui.hero.day}</span>
          <span className="inline-flex items-center gap-1.5">
            {c.ui.hero.scroll} <ArrowDown className="size-3.5" />
          </span>
        </div>
      </div>
    </section>
  );
}
