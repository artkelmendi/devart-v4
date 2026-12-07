"use client";

import { gsap } from "@/lib/gsap";

/**
 * Frame-budget watchdog. It watches real frame times, and if a device keeps missing frames
 * (an average under ~42 fps for two seconds) it switches the site to `quality.low` for good and
 * tells subscribers, so the heaviest effects step down: canvases drop to 1x resolution, the
 * contact field renders smaller, the "motion" poster updates at half rate. On a machine that
 * keeps up, nothing changes. A device that reports 2 GB of memory or less starts low.
 *   onQuality((low) => { dprCap = low ? 1 : 2; resize(); });
 */
export const quality = { low: false };

type Listener = (low: boolean) => void;
const listeners = new Set<Listener>();

export function onQuality(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function goLow() {
  if (quality.low) return;
  quality.low = true;
  document.documentElement.dataset.quality = "low";
  listeners.forEach((fn) => fn(true));
}

/** Start watching (once, from SmoothScroll). Returns a stop function. */
export function watchQuality() {
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem !== undefined && mem <= 2) goLow();

  let avg = 16.7; // ms, smoothed
  let over = 0; // ms spent over budget lately
  let settle = 0;
  const tick = (_time: number, dt: number) => {
    if (quality.low) return;
    // ignore tab switches and debugger pauses
    if (document.hidden || dt > 250) return;
    // let the page settle first (fonts, images, shader compiles, the intro)
    settle += dt;
    if (settle < 3000) return;
    avg += (dt - avg) * 0.05;
    over = avg > 24 ? over + dt : Math.max(0, over - dt);
    if (over > 2000) goLow();
  };
  gsap.ticker.add(tick);
  return () => gsap.ticker.remove(tick);
}
