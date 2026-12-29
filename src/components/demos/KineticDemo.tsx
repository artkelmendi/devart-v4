"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { useLang } from "@/components/Lang";
import { quality } from "@/lib/quality";

/**
 * Motion card: a kinetic type poster. "motion" is stacked in rows (solid and outlined) and a
 * wave of weight and width travels through Archivo's variable axes, diagonally across the
 * rows. Near the cursor the letters swell toward full weight and width.
 *
 * Kept light on purpose: every new weight/width pair makes the browser build a new instance of
 * the font and reshape the letter, which is what made this card stutter. So the axes move in
 * LEVELS fixed steps (the same few instances are reused from cache, and the steps are under a
 * pixel at this size), a letter is only touched when its step changes, updates are capped at
 * 60 fps (30 on slow devices, see lib/quality.ts), and it rests when off screen or covered.
 */
const WORD = "motion";
const ROWS = 5;
const LEVELS = 36;

export function KineticDemo() {
  const { demos } = useLang().c.ui;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-k]"));
    const shown = new Int16Array(letters.length).fill(-1); // step each letter is showing
    const reduce = prefersReducedMotion();
    const pointer = { x: 0.5, y: 0.5, on: 0, target: 0 };
    let raf = 0;
    let active = false;
    let t = 1.7;
    let last = performance.now();
    let drawn = 0;

    const paint = (now = performance.now()) => {
      if (active && !reduce) raf = requestAnimationFrame(paint);
      // high-refresh screens don't need more than 60 updates a second; slow devices get 30
      if (now - drawn < (quality.low ? 28 : 12)) return;
      drawn = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) t += dt;
      pointer.on += (pointer.target - pointer.on) * (1 - Math.pow(0.88, dt * 60));
      const n = WORD.length;
      for (let k = 0; k < letters.length; k++) {
        const i = k % n;
        const r = Math.floor(k / n);
        // travelling wave, offset per letter and per row so it runs diagonally
        let v = 0.5 + 0.5 * Math.sin(t * 1.5 - i * 0.62 - r * 0.85);
        v = v * v * (3 - 2 * v);
        if (pointer.on > 0.001) {
          const dx = (i + 0.5) / n - pointer.x;
          const dy = ((r + 0.5) / ROWS - pointer.y) * 1.3;
          const near = Math.exp(-(dx * dx + dy * dy) / 0.035);
          v = v * (1 - 0.55 * pointer.on) + near * pointer.on;
        }
        const step = Math.round(v * LEVELS);
        if (step === shown[k]) continue;
        shown[k] = step;
        const q = step / LEVELS;
        letters[k].style.fontVariationSettings = `"wght" ${Math.round(180 + 720 * q)}, "wdth" ${Math.round((66 + 59 * q) * 10) / 10}`;
      }
    };

    const stop = onActive(el, (on) => {
      active = on;
      cancelAnimationFrame(raf);
      if (on && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(paint);
      }
    });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = (e.clientY - r.top) / r.height;
      pointer.target = 1;
    };
    const leave = () => (pointer.target = 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    paint();

    return () => {
      cancelAnimationFrame(raf);
      stop();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={root}
      className="relative flex h-full md:min-h-[18rem] select-none flex-col justify-center overflow-hidden [contain:layout_paint] [container-type:inline-size]"
      role="img"
      data-still=""
      aria-label={demos.motion}
    >
      {Array.from({ length: ROWS }, (_, r) => (
        <div
          key={r}
          aria-hidden="true"
          className={`flex justify-center whitespace-nowrap ${r > 2 ? "max-md:hidden" : ""}`} // three rows are enough on a phone
          style={{
            fontSize: "23cqw",
            lineHeight: 0.86,
            letterSpacing: "-0.02em",
            // outlined rows: hide the fill, keep `color` so the stroke can use it
            WebkitTextFillColor: r % 2 ? "transparent" : undefined,
            WebkitTextStroke: r % 2 ? "0.014em currentColor" : undefined,
          }}
        >
          {WORD.split("").map((ch, i) => (
            <span key={i} data-k="" className="inline-block">
              {ch}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
