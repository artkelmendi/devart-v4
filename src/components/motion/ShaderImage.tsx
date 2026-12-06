"use client";

import { useEffect, useRef } from "react";
import { createQuadProgram } from "@/lib/webgl";
import { prefersReducedMotion } from "@/lib/gsap";
import { scroll } from "@/lib/scroll";
import { IMAGE_FRAG } from "@/shaders/image";

/**
 * An image drawn through a WebGL shader: liquid ripple + slight zoom on hover,
 * RGB split and bend driven by scroll velocity. The plain <img> stays underneath
 * as the accessible fallback (and is what shows if WebGL is unavailable).
 * The GL context only exists while the image is near the viewport.
 */
export function ShaderImage({
  src,
  alt,
  className = "",
  imgClassName = "",
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = wrap.current!;
    const cv = canvas.current!;
    if (prefersReducedMotion()) return;
    let prog: ReturnType<typeof createQuadProgram> = null;
    let raf = 0;
    let img: HTMLImageElement | null = null;
    let ready = false;
    let t = 0;
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, h: 0, th: 0, v: 0 };

    const draw = () => {
      if (!prog || !ready) return;
      t += 0.016;
      m.x += (m.tx - m.x) * 0.12;
      m.y += (m.ty - m.y) * 0.12;
      m.h += (m.th - m.h) * 0.07;
      m.v += (Math.max(-40, Math.min(40, scroll.velocity)) / 40 - m.v) * 0.1;
      const { width, height } = prog.resize(1.5);
      prog.set("uRes", [width, height]);
      prog.set("uImg", [img!.naturalWidth, img!.naturalHeight]);
      prog.set("uMouse", [m.x, m.y]);
      prog.set("uHover", m.h);
      prog.set("uVel", m.v);
      prog.set("uTime", t);
      prog.draw();
      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (prog) return;
      prog = createQuadProgram(cv, IMAGE_FRAG);
      if (!prog) return;
      img = new Image();
      img.decoding = "async";
      img.src = src;
      img.onload = () => {
        if (!prog) return;
        prog.texture("uTex", img!);
        ready = true;
        cv.style.opacity = "1";
        raf = requestAnimationFrame(draw);
      };
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      ready = false;
      cv.style.opacity = "0";
      prog?.destroy();
      prog = null;
    };

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "200px 400px" });
    io.observe(host);

    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      m.tx = (e.clientX - r.left) / r.width;
      m.ty = 1 - (e.clientY - r.top) / r.height;
      m.th = 1;
    };
    const leave = () => (m.th = 0);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);

    return () => {
      io.disconnect();
      stop();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [src]);

  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover object-top ${imgClassName}`} />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
      />
    </div>
  );
}
