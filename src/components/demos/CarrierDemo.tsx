"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { tokenChannels } from "@/lib/palette";
import { onTheme } from "@/lib/theme";
import { onActive } from "@/lib/active";
import { quality } from "@/lib/quality";

/**
 * Embedded card: "devart." transmitted the way a radio sends it. Each character's 8 ASCII
 * bits are BPSK-modulated onto a carrier (a bit of 1 flips the phase); the wave scrolls past
 * the "now" line, the letter on air lights up, and the cursor adds interference.
 */
const TEXT = "devart.";
const BITS = Array.from(TEXT).flatMap((c) =>
  c
    .charCodeAt(0)
    .toString(2)
    .padStart(8, "0")
    .split("")
    .map(Number),
);
const BIT_S = 0.42; // seconds per bit
const CYCLES = 2; // carrier cycles per bit
const VISIBLE_BITS = 9;

const bitAt = (k: number) => BITS[((k % BITS.length) + BITS.length) % BITS.length];

export function CarrierDemo() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-ch]"));
    const reduce = prefersReducedMotion();
    // the Embedded card trades places with the page on the light theme, so the carrier follows the tokens
    let IVORY = tokenChannels("--color-ivory", "#f5f1ea");
    let ACCENT = tokenChannels("--color-accent", "#8fb8ff");
    const offTheme = onTheme(() => {
      IVORY = tokenChannels("--color-ivory", "#f5f1ea");
      ACCENT = tokenChannels("--color-accent", "#8fb8ff");
    });
    const mono = getComputedStyle(cv).getPropertyValue("--font-mono").trim() || "monospace";
    let W = 0;
    let H = 0;
    let raf = 0;
    let drawn = 0;
    let now = 3.2; // in bits
    let last = performance.now();
    let lit = -1;
    const pointer = { x: -1, on: 0, target: 0 };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const smooth = (v: number) => {
      const c = Math.min(1, Math.max(0, v));
      return c * c * (3 - 2 * c);
    };

    const draw = () => {
      const t = performance.now();
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!reduce) now += dt / BIT_S;
      pointer.on += (pointer.target - pointer.on) * (1 - Math.pow(0.9, dt * 60));

      ctx.clearRect(0, 0, W, H);
      const pxPerBit = W / VISIBLE_BITS;
      const cx = W / 2;
      const mid = H * 0.42;
      const amp = H * 0.27;

      // axis
      ctx.strokeStyle = `rgba(${IVORY},0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(W, mid);
      ctx.stroke();

      // the carrier
      const wave = (x: number) => {
        const pos = now + (x - cx) / pxPerBit; // bit position under x
        const k = Math.floor(pos);
        const f = pos - k;
        const b = bitAt(k);
        // the amplitude dips where the phase flips, like a shaped (band-limited) symbol
        const left = bitAt(k - 1) !== b ? smooth(f / 0.3) : 1;
        const right = bitAt(k + 1) !== b ? smooth((1 - f) / 0.3) : 1;
        const env = 0.25 + 0.75 * Math.min(left, right);
        let y = (b ? -1 : 1) * env * Math.sin(Math.PI * 2 * CYCLES * pos);
        if (pointer.on > 0.01) {
          const g = Math.exp(-Math.pow((x - pointer.x) / (W * 0.12), 2));
          y += (Math.random() - 0.5) * 0.9 * g * pointer.on;
        }
        return mid - y * amp;
      };

      const fadeEdges = ctx.createLinearGradient(0, 0, W, 0);
      fadeEdges.addColorStop(0, `rgba(${IVORY},0)`);
      fadeEdges.addColorStop(0.14, `rgba(${IVORY},0.9)`);
      fadeEdges.addColorStop(0.86, `rgba(${IVORY},0.9)`);
      fadeEdges.addColorStop(1, `rgba(${IVORY},0)`);
      ctx.strokeStyle = fadeEdges;
      ctx.lineWidth = 1.6;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const y = wave(x);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // "now": the bit on air
      ctx.strokeStyle = `rgba(${ACCENT},0.9)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, mid - amp * 1.45);
      ctx.lineTo(cx, mid + amp * 1.45);
      ctx.stroke();

      // the bits under the wave, scrolling with it
      ctx.font = `500 ${Math.max(11, Math.min(15, W * 0.024))}px ${mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const nowBit = Math.floor(now);
      const first = Math.floor(now - VISIBLE_BITS / 2) - 1;
      for (let k = first; k <= first + VISIBLE_BITS + 2; k++) {
        const x = cx + (k + 0.5 - now) * pxPerBit;
        const edge = Math.min(1, Math.min(x, W - x) / (W * 0.14));
        if (edge <= 0) continue;
        const on = k === nowBit;
        ctx.fillStyle = on ? `rgba(${ACCENT},1)` : `rgba(${IVORY},${0.38 * edge})`;
        ctx.fillText(String(bitAt(k)), x, mid + amp * 1.85);
        // byte boundaries
        if (((k % 8) + 8) % 8 === 0) {
          const bx = cx + (k - now) * pxPerBit;
          ctx.fillStyle = `rgba(${IVORY},${0.22 * edge})`;
          ctx.fillRect(bx - 0.5, mid + amp * 1.6, 1, amp * 0.5);
        }
      }

      // light the character being sent
      const ch = Math.floor((((nowBit % BITS.length) + BITS.length) % BITS.length) / 8);
      if (ch !== lit) {
        letters.forEach((s, i) => s.classList.toggle("is-on", i === ch));
        lit = ch;
      }
    };

    // at most 60 frames a second (30 on slow devices), and only while it can be seen
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - drawn < (quality.low ? 28 : 12)) return;
      drawn = t;
      draw();
    };
    const stopActive = onActive(cv, (on) => {
      cancelAnimationFrame(raf);
      if (on && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(cv);

    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.target = 1;
    };
    const leave = () => (pointer.target = 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    size();
    draw();
    return () => {
      offTheme();
      cancelAnimationFrame(raf);
      stopActive();
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="flex h-full min-h-[18rem] flex-col justify-center gap-6 [container-type:inline-size]">
      <p
        className="flex justify-center font-[560] leading-none tracking-[-0.03em]"
        style={{ fontSize: "19cqw", fontVariationSettings: '"wdth" 110' }}
        aria-label="devart., sent one bit at a time"
      >
        {Array.from(TEXT).map((c, i) => (
          <span
            key={i}
            data-ch=""
            aria-hidden="true"
            className="text-ivory/15 transition-colors duration-300 [&.is-on]:text-ivory"
          >
            {c}
          </span>
        ))}
      </p>
      <canvas
        ref={canvas}
        className="block h-[clamp(11rem,22cqw,15rem)] w-full"
        role="img"
        aria-label="A radio carrier scrolling past a marker; its phase flips with each bit of the text"
      />
    </div>
  );
}
