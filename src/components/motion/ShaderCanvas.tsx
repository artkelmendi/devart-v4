"use client";

import { useEffect, useRef } from "react";
import { createQuadProgram, type UniformValue } from "@/lib/webgl";
import { tokenRgb } from "@/lib/palette";
import { prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { quality, onQuality } from "@/lib/quality";

/**
 * Runs any full-screen fragment shader in a canvas that fills its parent.
 * Built-in uniforms: uRes (px), uTime (s), uMouse (0..1, y up), uHover (0..1, smoothed).
 * Pass extra constant uniforms via `uniforms`; a string value names a CSS colour token
 * (e.g. "--color-accent") and is read from globals.css. Pauses when off-screen; runs at
 * 30 fps while idle and 60 while the cursor is over it; on slow devices (lib/quality.ts) it
 * renders at 60% resolution. Renders one still frame under reduced motion. Falls back to
 * nothing if WebGL is missing.
 *   <ShaderCanvas fragment={FIELD_FRAG} uniforms={{ uA: hexToRgb("#0d0c0c") }} />
 */
export function ShaderCanvas({
  fragment,
  uniforms = {},
  dprCap = 1,
  speed = 1,
  className = "",
}: {
  fragment: string;
  uniforms?: Record<string, UniformValue | `--${string}`>;
  dprCap?: number;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const uniRef = useRef(uniforms);
  uniRef.current = uniforms;

  useEffect(() => {
    const canvas = ref.current!;
    const prog = createQuadProgram(canvas, fragment);
    if (!prog) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();
    let drawn = 0;
    let time = 7.3;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, h: 0, th: 0 };
    let size = prog.resize(quality.low ? dprCap * 0.6 : dprCap);

    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) time += dt * speed;
      const glide = 1 - Math.pow(0.94, dt * 60);
      mouse.x += (mouse.tx - mouse.x) * glide;
      mouse.y += (mouse.ty - mouse.y) * glide;
      mouse.h += (mouse.th - mouse.h) * (1 - Math.pow(0.95, dt * 60));
      prog.set("uRes", [size.width, size.height]);
      prog.set("uTime", time);
      prog.set("uMouse", [mouse.x, mouse.y]);
      prog.set("uHover", mouse.h);
      for (const [k, v] of Object.entries(uniRef.current)) prog.set(k, typeof v === "string" ? tokenRgb(v) : v);
      prog.draw();
    };
    // a full-screen shader is the costliest thing on a page: the field drifts slowly, so 30 frames
    // a second look the same as 120, and it goes up to 60 only while the cursor plays with it
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const lively = mouse.th > 0 || mouse.h > 0.02;
      if (t - drawn < (lively && !quality.low ? 12 : 28)) return;
      drawn = t;
      render();
    };

    const stopActive = onActive(
      canvas,
      (on) => {
        cancelAnimationFrame(raf);
        if (on && !reduce) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      },
      "100px",
    );
    // size from a ResizeObserver, not by reading the layout every frame
    const fit = () => {
      size = prog.resize(quality.low ? dprCap * 0.6 : dprCap);
      render();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const stopQuality = onQuality(fit);

    const host = canvas.parentElement!;
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      mouse.th = 1;
    };
    const leave = () => (mouse.th = 0);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    render();

    return () => {
      cancelAnimationFrame(raf);
      stopActive();
      ro.disconnect();
      stopQuality();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      prog.destroy();
    };
  }, [fragment, dprCap, speed]);

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
