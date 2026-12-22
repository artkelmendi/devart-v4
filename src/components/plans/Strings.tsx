"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { StringLines } from "@/components/plans/StepFace";

/**
 * Solo, duo, trio: one, two or three strings across a plan's panel. A pointer crossing one plucks
 * it where it crossed; left alone, they play a slow figure, `phase` seconds into a shared bar, so
 * the three panels answer each other. Each string is one SVG curve that rings out and stops:
 * nothing runs between plucks. Listens on its parent (the panel). Pauses while `on` is false.
 * How far apart they are is set with the panel's place (placeSteps, `data-gap`).
 */
const BAR = 5.4; // seconds

export function Strings({ n, phase, on, className = "" }: { n: number; phase: number; on: boolean; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const play = useRef<{ start: () => void; stop: () => void } | null>(null);

  useEffect(() => {
    const svg = root.current!.querySelector("svg")!;
    const host = root.current!.parentElement!;
    const paths = [...svg.querySelectorAll("path")];
    const s = paths.map(() => ({ d: 0, x: 0.5 }));
    let W = 0;
    let gap = 22;
    const yOf = (i: number) => 2 + i * gap;
    const draw = (i: number) => paths[i].setAttribute("d", `M0 ${yOf(i)}Q${(s[i].x * W).toFixed(1)} ${(yOf(i) + s[i].d * 2).toFixed(2)} ${W} ${yOf(i)}`);
    const ro = new ResizeObserver(() => {
      W = svg.clientWidth;
      gap = Number(svg.dataset.gap) || gap;
      paths.forEach((_, i) => draw(i));
    });
    ro.observe(host);
    if (prefersReducedMotion()) return () => ro.disconnect();

    const pluck = (i: number, x: number, amp: number) => {
      s[i].x = Math.min(0.92, Math.max(0.08, x));
      gsap.fromTo(s[i], { d: amp }, { d: 0, duration: 2.4, ease: "elastic.out(1.15,0.07)", overwrite: true, onUpdate: () => draw(i) });
    };

    // the figure it plays by itself
    let bar: gsap.core.Timeline | null = null;
    let seen = false;
    let wanted = false;
    const sync = () => {
      if (seen && wanted && !bar) {
        bar = gsap.timeline({ repeat: -1 });
        paths.forEach((_, i) => bar!.call(() => pluck(i, 0.3 + 0.2 * i, i % 2 ? -9 : 10), [], phase + i * 0.16));
        bar.set({}, {}, BAR);
      } else if (!(seen && wanted) && bar) {
        bar.kill();
        bar = null;
      }
    };
    play.current = {
      start: () => ((wanted = true), sync()),
      stop: () => ((wanted = false), sync()),
    };
    const off = onActive(svg, (a) => ((seen = a), sync()));

    let last: number | null = null;
    const move = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const y = e.clientY - r.top;
      if (last !== null)
        paths.forEach((_, i) => {
          if ((last! - yOf(i)) * (y - yOf(i)) < 0) pluck(i, (e.clientX - r.left) / r.width, Math.sign(y - last!) * Math.min(26, 10 + Math.abs(y - last!)));
        });
      last = y;
    };
    const leave = () => (last = null);
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const r = svg.getBoundingClientRect();
      paths.forEach((_, i) => pluck(i, (e.clientX - r.left) / r.width, 14));
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", tap);
    return () => {
      ro.disconnect();
      off();
      bar?.kill();
      gsap.killTweensOf(s);
      play.current = null;
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", tap);
    };
  }, [n, phase]);

  useEffect(() => {
    if (on) play.current?.start();
    else play.current?.stop();
  }, [on]);

  return (
    <span ref={root} className="contents">
      <StringLines n={n} className={className} />
    </span>
  );
}
