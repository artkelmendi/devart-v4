"use client";

import { useEffect, useRef } from "react";
import { gsap, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { scrollSource } from "@/lib/scroll";

/**
 * Custom cursor: a reticle. A dot sits exactly on the pointer inside four corner brackets
 * that open up with speed. Over a control (link, button) the brackets lock onto its edges and
 * keep tracking it while it moves or the page scrolls; pressing tightens them. Markup hooks:
 *   data-cursor="Visit"   the brackets frame a small ice label instead (for large areas)
 *   data-cursor="hide"    the cursor steps aside
 *   data-cursor-lock      lock onto this too, though it isn't a control
 * The dot and brackets use difference blending, so they read on ink, ivory and ice alike. Their
 * colour is fixed light (not the ivory token): on the paper theme that token is near-black, and
 * difference with a dark colour shows nothing.
 */
const PAD = 7; // gap between a locked control and the brackets
const IDLE = 20; // reticle size at rest
const MAX_LOCK = { w: 560, h: 220 }; // anything bigger is an area, not a control

type Mode = "idle" | "lock" | "label" | "hide";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const corners = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");
    const d = dot.current!;
    const t = tag.current!;
    const cs = corners.current;

    gsap.set([d, t, ...cs], { opacity: 0 });
    gsap.set([d, t], { xPercent: -50, yPercent: -50 });
    // each bracket is placed by its own corner point: tl, tr, br, bl
    gsap.set(cs[1], { xPercent: -100 });
    gsap.set(cs[2], { xPercent: -100, yPercent: -100 });
    gsap.set(cs[3], { yPercent: -100 });

    const dx = gsap.quickSetter(d, "x", "px");
    const dy = gsap.quickSetter(d, "y", "px");
    const tx = gsap.quickTo(t, "x", { duration: 0.2, ease: "power3.out" });
    const ty = gsap.quickTo(t, "y", { duration: 0.2, ease: "power3.out" });
    // slightly different timings per corner, so a lock assembles rather than jumps
    const cx = cs.map((c, i) => gsap.quickTo(c, "x", { duration: 0.15 + i * 0.02, ease: "power3.out" }));
    const cy = cs.map((c, i) => gsap.quickTo(c, "y", { duration: 0.15 + i * 0.02, ease: "power3.out" }));

    let px = -100;
    let py = -100;
    let speed = 0;
    let press = 0;
    let shown = false;
    let mode: Mode = "idle";
    let target: HTMLElement | null = null;
    let label = "";
    let labelW = 0; // half the label's size, measured when it changes rather than every frame
    let labelH = 0;
    let arm = 6;
    let raf = 0;

    const setArm = (a: number) => {
      if (Math.abs(a - arm) < 0.5) return;
      arm = a;
      gsap.to(cs, { width: a, height: a, duration: 0.35, ease: "power3.out" });
    };

    const resolve = (el: Element | null): { mode: Mode; el: HTMLElement | null; label: string } => {
      const host = el?.closest<HTMLElement>("[data-cursor]");
      if (host) {
        const v = host.dataset.cursor || "";
        return v === "hide" ? { mode: "hide", el: host, label: "" } : { mode: "label", el: host, label: v };
      }
      const ctl = el?.closest<HTMLElement>("a,button,[role=button],label,summary,select,[data-cursor-lock]");
      if (ctl && !(ctl as HTMLButtonElement).disabled) {
        const r = ctl.getBoundingClientRect();
        if (r.width < MAX_LOCK.w && r.height < MAX_LOCK.h) return { mode: "lock", el: ctl, label: "" };
      }
      return { mode: "idle", el: null, label: "" };
    };

    const apply = (s: ReturnType<typeof resolve>) => {
      if (s.mode === mode && s.el === target && s.label === label) return;
      mode = s.mode;
      target = s.el;
      label = s.label;
      if (mode === "label") {
        t.textContent = label;
        labelW = t.offsetWidth / 2 + 9;
        labelH = t.offsetHeight / 2 + 8;
      }
      gsap.to(t, { opacity: mode === "label" ? 1 : 0, scale: mode === "label" ? 1 : 0.85, duration: 0.3, ease: "expo.out" });
      gsap.to(d, { scale: mode === "idle" ? 1 : 0, duration: 0.25, ease: "power3.out" });
      gsap.to(cs, { opacity: mode === "hide" ? 0 : 1, duration: 0.25 });
      if (mode === "lock" && target) {
        const r = target.getBoundingClientRect();
        setArm(Math.max(6, Math.min(12, Math.min(r.width, r.height) / 4)));
      } else setArm(mode === "label" ? 8 : 6);
    };

    const frame = () => {
      speed *= 0.86;
      press += ((pressed ? 1 : 0) - press) * 0.35;
      let l: number, tp: number, rt: number, bt: number;
      if (mode === "lock" && target?.isConnected) {
        const r = target.getBoundingClientRect();
        const p = PAD - press * 4;
        l = r.left - p;
        tp = r.top - p;
        rt = r.right + p;
        bt = r.bottom + p;
      } else if (mode === "label") {
        l = px - labelW;
        tp = py - labelH;
        rt = px + labelW;
        bt = py + labelH;
      } else {
        const s = (IDLE + Math.min(18, speed * 0.7)) / 2 - press * 3;
        l = px - s;
        tp = py - s;
        rt = px + s;
        bt = py + s;
      }
      cx[0](l);
      cy[0](tp);
      cx[1](rt);
      cy[1](tp);
      cx[2](rt);
      cy[2](bt);
      cx[3](l);
      cy[3](bt);
      raf = requestAnimationFrame(frame);
    };

    let pressed = false;
    const show = () => {
      if (shown) return;
      shown = true;
      gsap.to([d, ...(mode === "hide" ? [] : cs)], { opacity: 1, duration: 0.3 });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      speed = Math.max(speed, Math.hypot(e.movementX, e.movementY));
      px = e.clientX;
      py = e.clientY;
      dx(px);
      dy(py);
      tx(px);
      ty(py);
      show();
      apply(resolve(e.target as Element));
    };
    // what's under a still pointer changes when the page scrolls. Checking makes the browser
    // settle the layout there and then, so do it at most ten times a second, not every frame
    // (the last check always lands after the scroll stops)
    let pending = 0;
    const scroll = () => {
      if (pending || !shown) return;
      pending = window.setTimeout(() => {
        pending = 0;
        apply(resolve(document.elementFromPoint(px, py)));
      }, 100);
    };
    const leave = () => {
      shown = false;
      gsap.to([d, t, ...cs], { opacity: 0, duration: 0.3 });
    };
    const down = () => (pressed = true);
    const up = () => (pressed = false);

    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", move, { passive: true });
    scrollSource().addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    html.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(pending);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      scrollSource().removeEventListener("scroll", scroll);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      html.removeEventListener("pointerleave", leave);
    };
  }, []);

  const bracket = "pointer-events-none fixed left-0 top-0 z-[90] opacity-0 size-1.5 border-[#f5f1ea] mix-blend-difference";
  return (
    // no z-index or position here: each piece must blend against the page, not this wrapper
    <div aria-hidden="true" className="hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      {["border-l-[1.5px] border-t-[1.5px]", "border-r-[1.5px] border-t-[1.5px]", "border-b-[1.5px] border-r-[1.5px]", "border-b-[1.5px] border-l-[1.5px]"].map(
        (b, i) => (
          <span
            key={i}
            ref={(el) => {
              if (el) corners.current[i] = el;
            }}
            className={`${bracket} ${b}`}
          />
        ),
      )}
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[90] opacity-0 size-[5px] rounded-full bg-[#f5f1ea] mix-blend-difference" />
      <div
        ref={tag}
        className="pointer-events-none fixed left-0 top-0 z-[91] opacity-0 whitespace-nowrap rounded-[3px] bg-accent px-2.5 py-1 font-mono text-micro font-medium uppercase tracking-[0.08em] text-ink"
      />
    </div>
  );
}
