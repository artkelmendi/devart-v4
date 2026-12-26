"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { scroll } from "@/lib/scroll";
import { TextReveal } from "@/components/motion/TextReveal";
import { act, type ActId } from "@/components/toolbox/acts";
import { useLang } from "@/components/Lang";

/**
 * The toolbox: every tool's name in big type, and each name does what the tool does (see
 * components/toolbox/acts.ts). While the wall is in view a reticle, the cursor's own brackets,
 * goes from name to name on its own; pointing at a name (or tapping it) plays that one instead.
 * Replaced two rows of scrolling logos, the page's one stock pattern (2026-12-21).
 */
const PAD = 8; // px between a name and the brackets

export function Toolbox() {
  const { c } = useLang();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const wall = root.current!;
      const words = gsap.utils.toArray<HTMLElement>("[data-tool]", wall);
      const corners = gsap.utils.toArray<HTMLElement>("[data-corner]", wall);
      let stop = () => {};
      let lit: HTMLElement | null = null;
      let held = false; // the pointer is on the wall
      let on = false;
      let wait: gsap.core.Tween | null = null;
      const recent: HTMLElement[] = [];

      const dark = () => {
        stop();
        stop = () => {};
        lit?.removeAttribute("data-on");
        lit = null;
      };

      const play = (word: HTMLElement, after: () => void, lead = 0) => {
        dark();
        lit = word;
        word.setAttribute("data-on", "");
        const go = () => (stop = act(word.dataset.tool as ActId, word, gsap.utils.toArray<HTMLElement>("[data-c]", word), after));
        if (!lead) return go();
        const later = gsap.delayedCall(lead, go);
        stop = () => later.kill();
      };

      /* ---- on its own: one name after another, never one of the last few ---- */
      const aim = (word: HTMLElement) => {
        const w = wall.getBoundingClientRect();
        const r = word.getBoundingClientRect();
        const l = r.left - w.left - PAD;
        const t = r.top - w.top - PAD / 2;
        const at = [[l, t], [l + r.width + PAD * 2, t], [l + r.width + PAD * 2, t + r.height + PAD], [l, t + r.height + PAD]];
        // slightly different timings per corner, so the lock assembles, as the cursor's does
        corners.forEach((c, i) => gsap.to(c, { x: at[i][0], y: at[i][1], opacity: 1, duration: 0.55 + i * 0.05, ease: "expo.inOut", overwrite: true }));
      };
      const next = () => {
        wait = null;
        if (!on || held) return;
        if (Math.abs(scroll.velocity) > 8) return rest(0.4); // passing by: let the page have the frames
        const seen = words.filter((w) => {
          const r = w.getBoundingClientRect();
          return r.top > 80 && r.bottom < window.innerHeight - 40 && !recent.includes(w);
        });
        if (!seen.length) return rest(0.6);
        const word = seen[Math.floor(Math.random() * seen.length)];
        recent.push(word);
        if (recent.length > 8) recent.shift();
        aim(word);
        play(word, () => rest(0.7), 0.42);
      };
      const rest = (s: number) => {
        wait?.kill();
        wait = gsap.delayedCall(s, next);
      };
      const pause = () => {
        wait?.kill();
        wait = null;
        dark();
        gsap.to(corners, { opacity: 0, duration: 0.3, overwrite: true });
      };

      /* ---- the names arrive, then the tour starts ---- */
      gsap.from(words, {
        y: 34,
        autoAlpha: 0,
        duration: 1,
        stagger: { each: 0.03, from: "random" },
        ease: "expo.out",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: wall, start: "top 82%", once: true },
      });
      const offActive = onActive(wall, (a) => {
        on = a;
        if (a && !held) rest(1.5);
        else if (!a) pause();
      });

      /* ---- the pointer takes over; a tap plays one name and the tour goes on ---- */
      const over = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const word = (e.target as Element).closest<HTMLElement>("[data-tool]");
        if (!word || (held && word === lit)) return;
        if (!held) pause();
        held = true;
        play(word, () => {});
      };
      const leave = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || !held) return;
        held = false;
        pause();
        if (on) rest(0.8);
      };
      const tap = (e: MouseEvent) => {
        const word = (e.target as Element).closest<HTMLElement>("[data-tool]");
        if (!word) return;
        wait?.kill();
        if (held) return play(word, () => {});
        aim(word);
        play(word, () => rest(1), 0.3);
      };
      wall.addEventListener("pointerover", over);
      wall.addEventListener("pointerleave", leave);
      wall.addEventListener("click", tap);
      return () => {
        offActive();
        wait?.kill();
        dark();
        wall.removeEventListener("pointerover", over);
        wall.removeEventListener("pointerleave", leave);
        wall.removeEventListener("click", tap);
      };
    },
    { scope: root },
  );

  return (
    <section id="toolbox" data-signal="0.12" data-signal-at="0.6" data-signal-spread="40" className="relative z-10 [--signal-x:0.965] max-md:[--signal-spread:6] max-md:[--signal-x:0.97] lg:[--signal-x:0.12]">
      {/* the signal line runs beside the names: in the labels' column, or down the right margin */}
      <div className="shell">
        <div className="mb-[clamp(2.5rem,5vw,4.5rem)] grid gap-6 md:grid-cols-12 md:items-end">
          <TextReveal as="h2" className="type-h2 md:col-span-7">
            {c.ui.toolbox.title}
          </TextReveal>
          <TextReveal as="p" className="max-w-[36ch] text-stone md:col-span-5 md:justify-self-end" delay={0.1}>
            {c.ui.toolbox.lead}
          </TextReveal>
        </div>

        <div ref={root} className="relative space-y-[clamp(2.25rem,4.5vw,4rem)]">
          {c.tools.map((g, i) => (
            <div key={i} className="grid gap-y-3 lg:grid-cols-12 lg:gap-x-6">
              <h3 className="font-medium text-ivory lg:col-span-2 lg:pt-[0.9em]">{g.label}</h3>
              <ul
                data-still=""
                className="flex flex-wrap gap-x-[0.62em] gap-y-[0.08em] font-[540] leading-[1.18] tracking-[-0.03em] select-none lg:col-span-10"
                style={{ fontSize: "clamp(2rem, 1.05rem + 3.35vw, 4.25rem)", fontVariationSettings: '"wdth" 104' }}
              >
                {g.tools.map((t) => (
                  <li key={t.name}>
                    <span className="sr-only">{t.name}</span>
                    <span
                      aria-hidden="true"
                      data-tool={t.act}
                      data-cursor-lock=""
                      className="relative inline-block whitespace-nowrap text-ivory/45 transition-colors duration-500 data-on:text-ivory motion-reduce:text-ivory"
                    >
                      {[...t.name].map((ch, i) => (
                        <span key={i} data-c="" className="inline-block whitespace-pre">
                          {ch}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* the reticle: the cursor's four brackets, in the signal colour */}
          <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0">
            {[
              "border-l-[1.5px] border-t-[1.5px]",
              "-translate-x-full border-r-[1.5px] border-t-[1.5px]",
              "-translate-x-full -translate-y-full border-b-[1.5px] border-r-[1.5px]",
              "-translate-y-full border-b-[1.5px] border-l-[1.5px]",
            ].map((b, i) => (
              <span key={i} data-corner="" className={`absolute left-0 top-0 size-2.5 border-accent opacity-0 ${b}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
