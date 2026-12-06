"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Motion card: a kinetic type poster. "motion" is stacked in rows (solid and outlined) and a
 * wave of weight and width travels through Archivo's variable axes, diagonally across the
 * rows. Near the cursor the letters swell toward full weight and width.
 */
const WORD = "motion";
const ROWS = 5;

export function KineticDemo() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-k]"));
    const reduce = prefersReducedMotion();
    const pointer = { x: 0.5, y: 0.5, on: 0, target: 0 };
    let raf = 0;
    let visible = false;
    let t = 1.7;
    let last = performance.now();

    const paint = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) t += dt;
      pointer.on += (pointer.target - pointer.on) * (1 - Math.pow(0.88, dt * 60));
      const n = WORD.length;
      letters.forEach((s, k) => {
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
        const wght = Math.round(180 + 720 * v);
        const wdth = Math.round(66 + 59 * v);
        s.style.fontVariationSettings = `"wght" ${wght}, "wdth" ${wdth}`;
      });
      if (visible && !reduce) raf = requestAnimationFrame(paint);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(paint);
      }
    });
    io.observe(el);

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
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={root}
      className="relative flex h-full min-h-[18rem] select-none flex-col justify-center overflow-hidden [container-type:inline-size]"
      role="img"
      aria-label="The word motion stacked in five rows, its letters swelling in weight and width in a travelling wave"
    >
      {Array.from({ length: ROWS }, (_, r) => (
        <div
          key={r}
          aria-hidden="true"
          className="flex justify-center whitespace-nowrap"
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
