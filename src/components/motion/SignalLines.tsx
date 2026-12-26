"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scroll, scrollTop, scrollHeight } from "@/lib/scroll";
import { intro } from "@/lib/intro";
import { signal } from "@/lib/signal";
import { tokenChannels } from "@/lib/palette";
import { onTheme, theme } from "@/lib/theme";
import { quality, onQuality } from "@/lib/quality";
import { isResting } from "@/lib/active";
import { easeStops } from "@/lib/ease";

/**
 * The page's backbone: a braid of signal strands that starts in the hero, threads through
 * the wordmark's dot, winds behind every section and ends in the footer wordmark's dot.
 * Strands are drawn down to a "head" that follows the scroll; just above it they pinch together
 * and run into it, and the head is a small receiver (core, ring, turning reticle arcs, a dashed
 * lead of the path ahead) that flashes as each burst of packets arrives. Packets of light run
 * along them (faster while you scroll); each burst that passes a node makes it ring.
 * The cursor parts and lights the strands; a click sends a burst down the line.
 * With a palette (on /plans, the plan colours) each strand takes one colour, the cursor lights
 * them in their own colour, and signal "focus" events brighten one colour's strands, send a
 * burst down them and tint the head.
 *
 * Steer it from markup, no code changes needed:
 *   data-signal-origin             start point (first rendered one wins, so responsive
 *                                  markers can be hidden with display classes)
 *   data-signal="0.8"              waypoint: the line passes x = 80% of the viewport width…
 *   data-signal-at="0.3"           …at 30% down the element (default 0.5)
 *   style="--signal-x: 0.6"        responsive x for a waypoint (overrides data-signal)
 *   data-signal-spread="60"        braid width in px around a waypoint or origin
 *   style="--signal-spread: 6"     responsive braid width for a waypoint (overrides the above)
 *   data-signal-node               strands converge through this element and it rings
 *                                  when packets pass (see lib/signal.ts)
 *   data-signal-end                end point (centre of the element)
 */

type Anchor = { x: number; y: number; spread: number; m: number; node?: Element; r?: number };

/** frame-rate independent version of `v += (target - v) * rate` (rate tuned at 60 fps) */
const follow = (rate: number, dt: number) => 1 - Math.pow(1 - rate, dt * 60);
const smooth = (v: number) => v * v * (3 - 2 * v);

const rgb = (s: string) => s.split(",").map(Number);

export function SignalLines({ strands = 6, palette }: { strands?: number; palette?: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = prefersReducedMotion();
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const N = mobile ? Math.max(3, strands - 2) : strands;
    // colours come from the tokens and change with the theme. On paper the strands are ink, the
    // packets' heads take the signal colour (an ink drop reads as dirt) and the cursor's "light"
    // darkens the strands a little less
    let IVORY = "";
    let ACCENT = "";
    let HEAD = "";
    let BASE = 0.12;
    let LAMP = 0.42;
    let LIGHT = false;
    let COLS: string[] | null = null; // per palette colour, "r,g,b"
    const paint = () => {
      const light = theme() === "light";
      IVORY = tokenChannels("--color-ivory", "#f5f1ea");
      ACCENT = tokenChannels("--color-accent", "#8fb8ff");
      HEAD = light ? ACCENT : IVORY;
      BASE = light ? 0.16 : 0.12;
      LAMP = light ? 0.3 : 0.42;
      LIGHT = light;
      COLS = palette?.length ? palette.map((n) => tokenChannels(n, "#8fb8ff")) : null;
    };
    paint();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let pts: Anchor[] = [];
    let endEl: Element | null = null;
    let endCheck = 0;
    let ready = false;
    let grow = 0; // 0..1 after the intro
    let head = 0; // doc-space y of the head (smoothed)
    let time = 0;
    let flow = 0; // packet travel, px
    let lastBeat = -10;
    let spin = 0; // reticle turn, rad
    let hit = 0; // 1 when a burst reaches the head, decays
    const mouse = { x: -1e4, y: -1e4, sx: -1e4, sy: -1e4, on: 0, speed: 0 };
    const bursts: { y: number; life: number; plan?: number }[] = [];
    // palette focus: how bright each colour's strands are (eased), and the head's colour
    const P = palette?.length ?? 0;
    let focus: number | null = null;
    const weight = Array.from({ length: P }, () => 1);
    let headRgb = rgb(tokenChannels("--color-accent", "#8fb8ff"));
    const plan = (i: number) => (P ? i % P : 0);
    const colOf = (i: number) => (COLS ? COLS[plan(i)] : ACCENT);
    const wOf = (i: number) => (P ? weight[plan(i)] : 1);
    const rings: { x: number; y: number; r: number; life: number }[] = [];

    /* ---------------------------- geometry ---------------------------- */
    const docY = (r: DOMRect, at = 0.5) => r.top + scrollTop() + r.height * at;
    const rendered = (el: Element) => el.getClientRects().length > 0;
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: docY(r), r: Math.max(r.width, r.height) / 2 };
    };

    function measure() {
      // the bitmap must match the canvas's own box exactly, or the drawing is stretched:
      // - width: the page beside the scrollbar (innerWidth would include it, squeezing every
      //   x towards the left, ~10px off by the right edge, so the line missed the footer dot)
      // - height: 100lvh (the viewport with the browser bars hidden), so it keeps its size
      //   when mobile toolbars slide in and out; a stretched bitmap is what made lines jump
      const box = canvas.getBoundingClientRect();
      W = box.width || document.documentElement.clientWidth;
      H = box.height || window.innerHeight;
      // 2x on sharp screens; 1x if this device can't keep up (lib/quality.ts)
      dpr = Math.min(window.devicePixelRatio || 1, quality.low ? 1 : 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const defSpread = mobile ? 26 : 46;

      const origin = Array.from(document.querySelectorAll<HTMLElement>("[data-signal-origin]")).find(rendered);
      if (!origin) {
        pts = [];
        ready = false;
        return;
      }
      const o = centre(origin);
      const first: Anchor = { x: o.x, y: o.y, spread: parseFloat(origin.dataset.signalSpread || "10"), m: 0 };

      const raw: Anchor[] = [];
      document.querySelectorAll<HTMLElement>("[data-signal]").forEach((el) => {
        if (!rendered(el)) return;
        const r = el.getBoundingClientRect();
        const css = getComputedStyle(el);
        const cssX = parseFloat(css.getPropertyValue("--signal-x"));
        const cssSpread = parseFloat(css.getPropertyValue("--signal-spread"));
        raw.push({
          x: (Number.isFinite(cssX) ? cssX : parseFloat(el.dataset.signal || "0.5")) * W,
          y: docY(r, parseFloat(el.dataset.signalAt || "0.5")),
          spread: Number.isFinite(cssSpread) ? cssSpread : parseFloat(el.dataset.signalSpread || String(defSpread)),
          m: 0,
        });
      });
      document.querySelectorAll("[data-signal-node]").forEach((el) => {
        if (!rendered(el)) return;
        const c = centre(el);
        raw.push({ x: c.x, y: c.y, spread: 0, m: 0, node: el, r: c.r });
      });
      const end = document.querySelector("[data-signal-end]");
      endEl = end && rendered(end) ? end : null;
      if (endEl) {
        const c = centre(endEl);
        raw.push({ x: c.x, y: c.y, spread: 0, m: 0, r: c.r });
      }

      // strictly increasing in y; anything above the origin is dropped
      raw.sort((a, b) => a.y - b.y);
      pts = [first];
      for (const a of raw) {
        const last = pts[pts.length - 1];
        if (a.y > last.y + 70) pts.push(a);
        else if (a.node && pts.length > 1 && !last.node) pts[pts.length - 1] = a; // nodes win over waypoints
      }
      // only watch the end dot if it survived the merge above as the last point
      if (endEl && (pts[pts.length - 1].r === undefined || pts[pts.length - 1].node)) endEl = null;
      // Catmull-Rom style tangents of x(y); vertical through origin, nodes and end
      for (let k = 0; k < pts.length; k++) {
        const p0 = pts[Math.max(0, k - 1)];
        const p1 = pts[Math.min(pts.length - 1, k + 1)];
        pts[k].m = p1.y === p0.y ? 0 : ((p1.x - p0.x) / (p1.y - p0.y)) * 0.9;
        if (k === 0 || k === pts.length - 1 || pts[k].node) pts[k].m = 0;
        else {
          // never swing past a waypoint: no steeper than three times the gentler neighbour, and
          // upright where the line turns back or runs straight down (it used to drift over the copy
          // beside the gap it was meant to run in)
          const s0 = (pts[k].x - p0.x) / (pts[k].y - p0.y);
          const s1 = (p1.x - pts[k].x) / (p1.y - pts[k].y);
          const most = s0 * s1 <= 0 ? 0 : 3 * Math.min(Math.abs(s0), Math.abs(s1));
          pts[k].m = Math.max(-most, Math.min(most, pts[k].m));
        }
      }
      ready = pts.length > 1;
    }

    function seg(y: number) {
      let k = 0;
      while (k < pts.length - 2 && y > pts[k + 1].y) k++;
      return k;
    }
    function xAt(y: number) {
      const k = seg(y);
      const a = pts[k];
      const b = pts[k + 1];
      const h = b.y - a.y;
      const t = Math.min(1, Math.max(0, (y - a.y) / h));
      const t2 = t * t;
      const t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * a.x + (t3 - 2 * t2 + t) * h * a.m + (-2 * t3 + 3 * t2) * b.x + (t3 - t2) * h * b.m;
    }
    function spreadAt(y: number) {
      const k = seg(y);
      const a = pts[k];
      const b = pts[k + 1];
      const t = smooth(Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))));
      return a.spread + (b.spread - a.spread) * t;
    }

    /* ------------------------------ draw ------------------------------ */
    const phases = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2 * 0.85);
    const amps = Array.from({ length: N }, (_, i) => 0.55 + 0.45 * Math.sin(i * 2.3 + 1));
    const GAP = mobile ? 780 : 980; // doc px between packet bursts
    const LAG = 26; // px between strands inside a burst
    const PACKET = mobile ? 34 : 46; // packet length
    const PINCH = mobile ? 120 : 170; // px above the head over which the strands close into it

    // per-frame state used by pointAt()
    let mx = 0;
    let my = 0;
    let push = 0;
    let R = 0;
    let vel = 0;

    /** doc-space point of strand i at height y (braid + ripple + cursor push) */
    function pointAt(i: number, yy: number): [number, number] {
      const cx = xAt(yy);
      const dxdy = (xAt(yy + 2) - xAt(yy - 2)) / 4;
      const inv = 1 / Math.sqrt(1 + dxdy * dxdy);
      const near = Math.exp(-Math.pow((yy - head) / 420, 2));
      const ripple = reduce ? 0 : (1 + vel * 0.3) * near * Math.sin(yy * 0.05 - time * 3.2 + i * 0.9);
      // close the braid into the head, so every strand ends in it
      const pinch = smooth(Math.min(1, Math.max(0, (head - yy) / PINCH)));
      const off = (spreadAt(yy) * amps[i] * Math.sin(yy * 0.0036 + phases[i] + time * 0.5) + ripple) * pinch;
      let px = cx + inv * off;
      let py = yy - dxdy * inv * off;
      if (R && mouse.on > 0.01) {
        const ddx = px - mx;
        const ddy = py - my;
        const d = Math.hypot(ddx, ddy);
        if (d < R && d > 0.001) {
          const f = Math.pow(1 - d / R, 2) * push;
          px += (ddx / d) * f;
          py += (ddy / d) * f * 0.45;
        }
      }
      return [px, py];
    }

    function packet(i: number, y: number, len: number, alpha: number, width: number, sy: number, start: number) {
      const tailY = Math.max(start, y - len);
      if (y - tailY < 4) return;
      const p = new Path2D();
      let tx = 0;
      let ty = 0;
      let hx = 0;
      let hy = 0;
      for (let yy = tailY, n = 0; ; yy += 6, n++) {
        const c = Math.min(yy, y);
        const [px, py] = pointAt(i, c);
        if (n === 0) {
          p.moveTo(px, py - sy);
          tx = px;
          ty = py - sy;
        } else p.lineTo(px, py - sy);
        hx = px;
        hy = py - sy;
        if (c === y) break;
      }
      const g = ctx.createLinearGradient(tx, ty, hx, hy);
      const col = colOf(i);
      easeStops(g, col, 0, alpha);
      ctx.strokeStyle = g;
      ctx.lineWidth = width;
      ctx.stroke(p);
      ctx.fillStyle = `rgba(${COLS && LIGHT ? col : HEAD},${alpha * 0.9})`;
      ctx.beginPath();
      ctx.arc(hx, hy, width * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    function frame(_t: number, deltaMs: number) {
      if (!ready || isResting()) return;
      const dt = Math.min(deltaMs, 50) / 1000;
      if (!reduce) time += dt;
      const sy = scroll.y;
      vel = Math.min(Math.abs(scroll.velocity), 60);

      // the line has to land in the end dot: while it is near the screen, check twice a second
      // that the dot hasn't moved (late fonts, wrapping) without the page changing size
      endCheck -= dt;
      if (endEl && endCheck <= 0) {
        endCheck = 0.5;
        const last = pts[pts.length - 1];
        if (last.y - sy < H * 1.5) {
          const c = centre(endEl);
          if (Math.abs(c.x - last.x) > 0.5 || Math.abs(c.y - last.y) > 0.5) {
            measure();
            if (!ready) return;
          }
        }
      }

      const start = pts[0].y;
      const end = pts[pts.length - 1].y;
      const firstNode = pts.find((p) => p.node);

      // the head follows the viewport; it always reaches the hero node, and near the
      // bottom of the page it speeds up so it lands in the footer dot
      const maxScroll = scrollHeight() - H;
      const tail = Math.min(1, Math.max(0, (sy - (maxScroll - H * 0.7)) / (H * 0.7)));
      let target = sy + H * (0.64 + 0.4 * tail);
      if (firstNode) target = Math.max(target, firstNode.y + 70);
      target = Math.min(end, Math.max(start, target));
      head += (target - head) * (reduce ? 1 : follow(0.075, dt));
      if (grow < 0.02) head = start;

      // cursor smoothing
      mouse.sx += (mouse.x - mouse.sx) * follow(0.22, dt);
      mouse.sy += (mouse.y - mouse.sy) * follow(0.22, dt);
      mouse.speed *= Math.pow(0.9, dt * 60);
      mx = mouse.sx;
      my = mouse.sy + sy;
      R = mobile ? 0 : P ? 240 : 200;
      push = ((P ? 36 : 28) + Math.min(mouse.speed, 40) * (P ? 1.4 : 1.1)) * mouse.on;
      for (let k = 0; k < P; k++) weight[k] += ((focus === null || focus === k ? 1 : 0.4) - weight[k]) * follow(0.08, dt);
      const want = rgb(COLS && focus !== null ? COLS[focus] : ACCENT);
      headRgb = headRgb.map((v, k) => v + (want[k] - v) * follow(0.08, dt));
      const AC = headRgb.map(Math.round).join(",");

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const top = Math.max(start, sy - 40);
      const bottom = Math.min(head, sy + H + 40, end);
      if (bottom <= top) return;

      const step = mobile ? 8 : 6;
      const paths: Path2D[] = [];
      for (let i = 0; i < N; i++) {
        const p = new Path2D();
        let first = true;
        for (let y = top; ; y += step) {
          const yy = Math.min(y, bottom);
          const [px, py] = pointAt(i, yy);
          if (first) {
            p.moveTo(px, py - sy);
            first = false;
          } else p.lineTo(px, py - sy);
          if (yy === bottom) break;
        }
        paths.push(p);
      }

      // 1. quiet base strands
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1;
      if (COLS)
        paths.forEach((p, i) => {
          ctx.strokeStyle = `rgba(${colOf(i)},${(LIGHT ? 0.4 : 0.38) * grow * wOf(i)})`;
          ctx.stroke(p);
        });
      else {
        ctx.strokeStyle = `rgba(${IVORY},${BASE * grow})`;
        for (const p of paths) ctx.stroke(p);
      }

      ctx.globalCompositeOperation = "lighter";
      const hx = xAt(Math.min(head, end));
      const hy = head - sy;

      // 2. a soft accent tint where the head is (kept small on purpose)
      ctx.lineWidth = 1.1;
      paths.forEach((p, i) => {
        const col = COLS ? colOf(i) : ACCENT;
        const tint = ctx.createRadialGradient(hx, hy, 0, hx, hy, mobile ? 180 : 260);
        easeStops(tint, col, 0.42 * grow * wOf(i), 0);
        ctx.strokeStyle = tint;
        ctx.stroke(p);
      });

      // 3. cursor light
      if (mouse.on > 0.01 && R) {
        ctx.lineWidth = COLS ? 1.4 : 1.1;
        paths.forEach((p, i) => {
          const col = COLS ? colOf(i) : IVORY;
          const a = COLS ? (LIGHT ? 0.75 : 0.9) * Math.max(0.5, wOf(i)) : LAMP;
          const cg = ctx.createRadialGradient(mx, my - sy, 0, mx, my - sy, R * 1.1);
          easeStops(cg, col, a * mouse.on, 0);
          ctx.strokeStyle = cg;
          ctx.stroke(p);
        });
      }

      // 4. packets: bursts of light that run down the strands, faster while scrolling
      if (!reduce) {
        const prevFlow = flow;
        flow += dt * (150 + vel * 9);
        const limit = Math.min(head, bottom);
        for (let i = 0; i < N; i++) {
          const lag = i * LAG;
          for (let y = start + ((flow - lag) % GAP + GAP) % GAP; y <= limit + PACKET; y += GAP) {
            if (y < top || y > limit) continue;
            const fade = Math.min(1, (y - start) / 120);
            packet(i, y, PACKET, 0.85 * grow * fade * wOf(i), 1.5, sy, start);
          }
        }
        // a burst arriving at the head makes it flash (its distance to the next burst jumps by
        // about a GAP when one passes; the head's own movement only nudges it)
        const mid = ((N - 1) / 2) * LAG;
        const toHead = (v: number) => (((head - start - (v - mid)) % GAP) + GAP) % GAP;
        if (toHead(flow) > toHead(prevFlow) + GAP / 2 && head > start + 120) hit = 1;
        // a burst crossing the first node makes it ring (and tells the page, see lib/signal)
        if (firstNode?.node && head > firstNode.y) {
          const mid = ((N - 1) / 2) * LAG;
          const rel = (v: number) => (((firstNode.y - start - (v - mid)) % GAP) + GAP) % GAP;
          const onScreen = firstNode.y - sy > -60 && firstNode.y - sy < H + 60;
          if (rel(flow) > rel(prevFlow) && onScreen && time - lastBeat > 0.6) {
            lastBeat = time;
            rings.push({ x: firstNode.x, y: firstNode.y, r: firstNode.r ?? 10, life: 1 });
            signal.emit("node", { el: firstNode.node, x: firstNode.x, y: firstNode.y });
          }
        }
      }

      // 5. click bursts: a fast, brighter packet on every strand
      for (let k = bursts.length - 1; k >= 0; k--) {
        const b = bursts[k];
        b.y += dt * 1100;
        b.life -= dt * 0.6;
        if (b.life <= 0 || b.y > Math.min(head, end)) {
          bursts.splice(k, 1);
          continue;
        }
        if (b.y < top || b.y > bottom) continue;
        for (let i = 0; i < N; i++) if (b.plan === undefined || plan(i) === b.plan) packet(i, b.y - i * 10, PACKET * 1.8, b.life, 1.8, sy, start);
      }

      // 6. rings on nodes
      ctx.lineWidth = 1;
      for (let k = rings.length - 1; k >= 0; k--) {
        const r = rings[k];
        r.life -= dt * 0.9;
        if (r.life <= 0) {
          rings.splice(k, 1);
          continue;
        }
        const e = 1 - r.life;
        ctx.strokeStyle = `rgba(${AC},${0.55 * r.life * r.life})`;
        ctx.beginPath();
        ctx.arc(r.x, r.y - sy, r.r + 6 + e * 54, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. the head: a small receiver the strands run into. Once delivered it settles around the
      //    end dot (bigger, so the dot shows inside) and breathes.
      hit *= Math.pow(0.04, dt); // ~0.6 s flash
      spin += dt * (0.35 + vel * 0.05) * (reduce ? 0 : 1);
      const done = head >= end - 4;
      const ex = done ? pts[pts.length - 1].x : hx;
      const ey = done ? end - sy : hy;
      const core = done ? (pts[pts.length - 1].r ?? 6) : 0;
      if (done) {
        const breath = 0.7 + 0.3 * Math.sin(time * 2.2);
        const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 120);
        easeStops(eg, AC, 0.2 * breath, 0);
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, 120, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // the path ahead, dashed and fading: where the signal is going next
        const ahead = Math.min(mobile ? 56 : 80, end - head);
        if (ahead > 8) {
          ctx.setLineDash([2, 5]);
          ctx.lineDashOffset = -flow * 0.25;
          const lg = ctx.createLinearGradient(0, hy, 0, hy + ahead);
          easeStops(lg, AC, 0.5 * grow, 0);
          ctx.strokeStyle = lg;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let d = 10; d <= ahead; d += 6) {
            const ax = xAt(head + d);
            if (d === 10) ctx.moveTo(ax, hy + d);
            else ctx.lineTo(ax, hy + d);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const rr = (mobile ? 30 : 40) * (1 + hit * 0.25);
        const orb = ctx.createRadialGradient(hx, hy, 0, hx, hy, rr);
        easeStops(orb, AC, (0.18 + hit * 0.16) * grow, 0);
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(hx, hy, rr, 0, Math.PI * 2);
        ctx.fill();
        // core
        ctx.fillStyle = `rgba(${IVORY},${(0.85 + hit * 0.15) * grow})`;
        ctx.beginPath();
        ctx.arc(hx, hy, 2.1 + hit * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      // ring: tightens a little on each arrival
      const r1 = core + 6.5 - hit * 1.5;
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${AC},${(0.5 + hit * 0.4) * grow})`;
      ctx.beginPath();
      ctx.arc(ex, ey, r1, 0, Math.PI * 2);
      ctx.stroke();
      // reticle: four short arcs turning slowly (faster while scrolling), opening out on arrival
      const r2 = core + 12.5 + hit * 3;
      ctx.strokeStyle = `rgba(${IVORY},${(0.42 + hit * 0.3) * grow})`;
      for (let q = 0; q < 4; q++) {
        const a = spin + (q * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(ex, ey, r2, a - 0.32, a + 0.32);
        ctx.stroke();
      }
      // arrival flash: a thin ring that runs out and fades
      if (hit > 0.02) {
        ctx.strokeStyle = `rgba(${AC},${0.6 * hit * hit * grow})`;
        ctx.beginPath();
        ctx.arc(ex, ey, r2 + (1 - hit) * 22, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    /* ----------------------------- events ----------------------------- */
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.speed = Math.max(mouse.speed, Math.hypot(e.movementX, e.movementY));
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (mouse.sx < -1e3) {
        mouse.sx = e.clientX;
        mouse.sy = e.clientY;
      }
      gsap.to(mouse, { on: 1, duration: 0.4, overwrite: "auto" });
    };
    const onLeave = () => gsap.to(mouse, { on: 0, duration: 0.6, overwrite: "auto" });
    const onDown = (e: PointerEvent) => {
      if (reduce || !ready) return;
      if ((e.target as HTMLElement).closest("a,button,input,textarea,[data-no-pulse]")) return;
      const y = e.clientY + scroll.y;
      if (y < pts[0].y || y > head) return;
      if (bursts.length > 3) bursts.shift();
      bursts.push({ y, life: 1 });
    };

    let roTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(roTimer);
      roTimer = window.setTimeout(measure, 120);
    });
    ro.observe(document.body);
    // on phones the body is the screen's size and the content scrolls inside #scroller
    const main = document.querySelector("main");
    if (main) ro.observe(main);
    ScrollTrigger.addEventListener("refresh", measure);
    const offQuality = onQuality(measure);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    gsap.ticker.add(frame);
    const offTheme = onTheme(paint);
    const offFocus = signal.on("focus", ({ i, burst }) => {
      focus = i !== null && i >= 0 && i < P ? i : null;
      // a burst down that colour's strands, from the top of the screen
      if (burst && focus !== null && ready && !reduce) {
        if (bursts.length > 3) bursts.shift();
        bursts.push({ y: Math.max(pts[0].y, scroll.y + 40), life: 1, plan: focus });
      }
    });

    const offIntro = intro.on("done", () => {
      measure();
      head = pts[0]?.y ?? 0;
      gsap.to({ v: 0 }, { v: 1, duration: reduce ? 0 : 1.2, delay: reduce ? 0 : 0.15, ease: "power2.out", onUpdate() { grow = this.targets()[0].v; } });
    });

    return () => {
      offIntro();
      offTheme();
      offFocus();
      ro.disconnect();
      window.clearTimeout(roTimer);
      ScrollTrigger.removeEventListener("refresh", measure);
      offQuality();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      gsap.ticker.remove(frame);
    };
  }, [strands]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-0 h-lvh w-full" />;
}
