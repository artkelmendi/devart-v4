"use client";

import { useRef } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { scroll } from "@/lib/scroll";

const SESSION_KEY = "devart:intro-seen";

/**
 * Logo reveal before the site starts.
 * 1. letters rise from the baseline, the accent period drops in, a mono counter runs 000→100
 * 2. the curtain lifts while the wordmark FLIPs onto the hero wordmark ([data-hero-wordmark])
 * 3. emits intro "handoff" then "done" (see lib/intro.ts)
 * Repeat visits in the same tab get a shorter cut. Reduced motion skips it entirely.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const meta = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const html = document.documentElement;
      const finish = () => {
        el.style.display = "none";
        html.classList.remove("is-intro");
        scroll.lenis?.start();
        intro.emit("done");
      };

      // skip when: reduced motion, the failsafe already fired (very slow hydration),
      // or ?nointro is in the URL (QA screenshots, quick reloads while editing)
      const skip = new URLSearchParams(window.location.search).has("nointro");
      if (skip || prefersReducedMotion() || getComputedStyle(el).visibility === "hidden") {
        finish();
        return;
      }
      el.classList.remove("preloader-failsafe");
      html.classList.add("is-intro");
      scroll.lenis?.stop();

      let seen = false;
      try {
        seen = sessionStorage.getItem(SESSION_KEY) === "1";
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}

      const svg = mark.current!.querySelector("svg")!;
      const letters = svg.querySelectorAll<SVGGElement>("[data-letter]");
      const dot = svg.querySelector<SVGGElement>("[data-dot]")!;
      const counter = { v: 0 };
      const loadTime = seen ? 0.9 : 2.0;

      gsap.set(letters, { y: 300, opacity: 1 });
      gsap.set(dot, { y: -620, opacity: 1 });

      const fontsReady = Promise.race([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise((r) => setTimeout(r, 1500)),
      ]);

      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.to(
        counter,
        {
          v: 100,
          duration: loadTime,
          ease: "power2.inOut",
          onUpdate: () => {
            if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
          },
        },
        0,
      )
        .to(bar.current, { scaleX: 1, duration: loadTime, ease: "power2.inOut" }, 0)
        .to(letters, { y: 0, duration: seen ? 0.8 : 1.25, stagger: seen ? 0.04 : 0.075 }, 0.1)
        .to(dot, { y: 0, duration: seen ? 0.6 : 1.0, ease: "bounce.out" }, seen ? 0.35 : 0.8)
        .add(() => {
          fontsReady.then(flip);
        }, loadTime + 0.1);

      function flip() {
        const target = document.querySelector<SVGSVGElement>("[data-hero-wordmark]");
        const from = svg.getBoundingClientRect();
        const out = gsap.timeline({ defaults: { ease: "expo.inOut" }, onComplete: finish });

        out.to(meta.current, { opacity: 0, y: 12, duration: 0.5, ease: "power2.in" }, 0);
        out.to(bar.current, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.6, ease: "power2.in" }, 0);

        if (target) {
          const to = target.getBoundingClientRect();
          const s = to.width / from.width;
          out.to(
            mark.current,
            {
              x: to.left - from.left,
              y: to.top - from.top,
              scale: s,
              transformOrigin: "0 0",
              duration: 1.3,
            },
            0.15,
          );
        }
        out.to(curtain.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.3 }, 0.15);
        out.add(() => intro.emit("handoff"), ">-0.02");
        out.set(mark.current, { opacity: 0 });
      }

      fontsReady.then(() => tl.play());
      return () => {
        tl.kill();
        html.classList.remove("is-intro");
      };
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="preloader preloader-failsafe fixed inset-0 z-[100] pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={curtain}
        className="absolute inset-0 bg-ink"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      />
      <div className="absolute inset-0 grid place-items-center px-[var(--gutter)]">
        {/* no will-change here: a promoted layer is rasterised at its start size and looks soft while it scales up */}
        <div ref={mark} className="preloader-mark w-[min(74vw,860px)]">
          <Wordmark title="" className="block w-full h-auto text-ivory" />
        </div>
      </div>
      <div
        ref={meta}
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-[var(--gutter)] pb-[calc(var(--gutter)*0.9)]"
      >
        <p className="type-mono text-mute max-w-[22ch] leading-snug">
          Art Kelmendi
          <br />
          motion · products · web
        </p>
        <span
          ref={count}
          className="font-mono text-ivory leading-none tabular-nums tracking-tight"
          style={{ fontSize: "clamp(2.75rem, 1.5rem + 5vw, 6rem)" }}
        >
          000
        </span>
      </div>
      <div
        ref={bar}
        className="absolute left-0 bottom-0 h-px w-full origin-left bg-accent"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
