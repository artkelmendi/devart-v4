"use client";

import { useEffect, useRef } from "react";
import { createQuadProgram, type UniformValue } from "@/lib/webgl";
import { tokenRgb } from "@/lib/palette";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Runs any full-screen fragment shader in a canvas that fills its parent.
 * Built-in uniforms: uRes (px), uTime (s), uMouse (0..1, y up), uHover (0..1, smoothed).
 * Pass extra constant uniforms via `uniforms`; a string value names a CSS colour token
 * (e.g. "--color-accent") and is read from globals.css. Pauses when off-screen;
 * renders one still frame under reduced motion. Falls back to nothing if WebGL is missing.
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
    let visible = false;
    let last = performance.now();
    let time = 7.3;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, h: 0, th: 0 };

    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) time += dt * speed;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      mouse.h += (mouse.th - mouse.h) * 0.05;
      const { width, height } = prog.resize(dprCap);
      prog.set("uRes", [width, height]);
      prog.set("uTime", time);
      prog.set("uMouse", [mouse.x, mouse.y]);
      prog.set("uHover", mouse.h);
      for (const [k, v] of Object.entries(uniRef.current)) prog.set(k, typeof v === "string" ? tokenRgb(v) : v);
      prog.draw();
      if (visible && !reduce) raf = requestAnimationFrame(render);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) {
          last = performance.now();
          raf = requestAnimationFrame(render);
        }
      },
      { rootMargin: "100px" },
    );
    io.observe(canvas);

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
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      prog.destroy();
    };
  }, [fragment, dprCap, speed]);

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
