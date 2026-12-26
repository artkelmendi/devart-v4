"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { useLang } from "@/components/Lang";
import { onLang } from "@/lib/lang";
import type { Lang } from "@/content/copy";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { asset } from "@/lib/asset";
import { site } from "@/content/site";
import { quality, onQuality } from "@/lib/quality";
import { scroller } from "@/lib/scroll";
import { onTheme } from "@/lib/theme";
import { tokenChannels } from "@/lib/palette";

/**
 * The dive, between the work and contact: a MacBook showing this very site, and as you scroll
 * the camera flies into its screen, into the ice dot of the "devart." wordmark, until single
 * pixels show (with the grid between them and the RGB stripes inside), and finally one ice
 * pixel fills the view. Then that pixel lands: it shrinks into the full stop of the next heading
 * ("Let's make something that moves.").
 *
 * The camera takes 320svh of scroll, the last frame rests for 30, the landing takes 100, over a
 * sticky stage as tall as the screen ever gets (100lvh, so nothing shows under it once a phone's
 * toolbar has slid away; its words sit in the 100svh that are always visible). No JS pin, so
 * nothing moves when mobile toolbars slide in and out.
 *
 * The landing: Contact is pulled up one stage height, so it slides in under this section while
 * the stage is still stuck. Its full stop, [data-land], is the pixel: scaled up to cover the
 * screen, then down to its own size. It belongs to the heading, so it scrolls with it natively
 * and can't tremble against it on a phone. The DOM laptop is scaled throughout, but early on
 * (×1.5–2, on every screen) a canvas takes over its screen: it draws the capture inside the
 * screen's rectangle only, so the laptop's bezel and base stay the real ones, and the DOM
 * screenshot is hidden. The handover used to wait for ~1.3 screen px per image px, which on a
 * phone (small laptop) meant ×10: the browser was scaling a 2160 px screenshot tenfold (dropped
 * frames on phones) and any sub-pixel difference between the two showed as a doubled picture.
 * Both images are decoded before the canvas may take over, so its first draw doesn't stall. Once
 * the screen covers the whole view the laptop is hidden. Deep in, the canvas draws the capture
 * pixel for pixel (/work/devart.webp, with a lossless crop around the target, /work/devart-px.png).
 */

// /work/devart.webp: this site's hero in Safari's web area, 1512×898 pt at 2160 px wide. The same
// moment in Albanian is /work/devart-sq.webp; the wordmark, and so the pixel, sits in the same place.
const FILE: Record<Lang, string> = { en: "devart", sq: "devart-sq" };
const NAT = { w: 2160, h: 1283 };
// the pixel the camera lands on (inside the wordmark dot, near its upper-left edge)
const TARGET = { x: 1897, y: 1098 };
// /work/devart-px.png: a lossless crop around it
const CROP = { x: 1717, y: 978, w: 360, h: 240 };
const BEZEL = "#060607";
const ICE = "#8fb8ff"; // the pixel's own colour, in either theme
// scroll, in screens (100svh): the flight, a rest on the last frame, the landing
const FLIGHT = 3.2;
const REST = 0.3;

const CAPS = [
  { at: [-1, 0.22] },
  { at: [0.27, 0.55] },
  { at: [0.6, 0.86] },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease01 = (v: number) => v * v * (3 - 2 * v);
const window01 = (p: number, a: number, b: number, f = 0.035) => clamp((p - a) / f) * clamp((b - p) / f);

export function Dive() {
  const { lang, c } = useLang();
  const { dive } = c.ui;
  const root = useRef<HTMLElement>(null);
  const host = site.email.split("@")[1] ?? "";

  useGSAP(
    () => {
      const el = root.current!;
      const stage = el.querySelector<HTMLElement>("[data-stage]")!;
      const world = el.querySelector<HTMLElement>("[data-world]")!;
      const screenshot = () => el.querySelector<HTMLImageElement>("[data-laptop-screen] img")!;
      let shot = screenshot();
      const canvas = el.querySelector<HTMLCanvasElement>("[data-px]")!;
      const ctx = canvas.getContext("2d")!;
      const caps = gsap.utils.toArray<HTMLElement>("[data-cap]", el);
      const fin = el.querySelector<HTMLElement>("[data-final]")!;
      const readout = el.querySelector<HTMLElement>("[data-readout]")!;
      const zoomOut = el.querySelector<HTMLElement>("[data-zoom]")!;
      const pxOut = el.querySelector<HTMLElement>("[data-pxinfo]")!;
      const cam = el.querySelector<HTMLElement>("[data-cam]")!;
      const safe = el.querySelector<HTMLElement>("[data-safe]")!;
      const land = document.querySelector<HTMLElement>("[data-land]");
      const reduce = prefersReducedMotion();

      // the canvas's two images only load once the section is about a screen and a half away
      // (both decoded off the main thread first, so the canvas's first draw doesn't stall a frame);
      // on a language change the pictures it has stay until the other pair is ready
      let jpg: HTMLImageElement | null = null;
      let png: HTMLImageElement | null = null;
      let file = "";
      const load = () => {
        const f = FILE[document.documentElement.lang === "sq" ? "sq" : "en"];
        if (f === file) return;
        file = f;
        const pair = [`/work/${f}.webp`, `/work/${f}-px.png`].map((src) => Object.assign(new Image(), { decoding: "async", src: asset(src) }));
        Promise.all(pair.map((i) => i.decode()))
          .then(() => {
            if (f !== file) return; // the language changed meanwhile
            [jpg, png] = pair;
            render();
          })
          .catch(() => {});
      };
      const near = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          load();
          near.disconnect();
        },
        // root: on phones the page scrolls inside #scroller, whose clip a viewport margin can't reach
        { root: scroller(), rootMargin: "150% 0px" },
      );
      near.observe(el);
      const offLang = onLang(() => file && load());
      // one LCD pixel: a red, a green and a blue bar with dark gaps. Multiplied over the image at
      // full strength, each pixel of colour (r,g,b) becomes bars lit (r,0,0), (0,g,0), (0,0,b).
      const sub = document.createElement("canvas");
      sub.width = 12;
      sub.height = 12;
      const sctx = sub.getContext("2d")!;
      sctx.fillStyle = "#000";
      sctx.fillRect(0, 0, 12, 12);
      ["#ff0000", "#00ff00", "#0000ff"].forEach((c, i) => {
        sctx.fillStyle = c;
        sctx.fillRect(i * 4 + 0.5, 0.5, 3, 11);
      });
      const pattern = ctx.createPattern(sub, "repeat")!;

      let W = 0;
      let H = 0;
      let dpr = 1;
      let k = 1; // css px per image px at scale 1
      let imgL = 0;
      let imgT = 0;
      let T = { x: 0, y: 0 };
      let sEnd = 1;
      // how far the flight is; the drawing always reads it here, because a refresh moves it silently
      const state = { p: 0 };
      // the laptop's box at scale 1 and the readout's spot, both in stage px: the readout's colour
      // depends on what is under it (the page, the dark laptop, or the ice pixel at the end)
      let lap = { l: 0, t: 0, r: 0, b: 0 };
      let spot = { x: 0, y: 0 };

      // the landing: the full stop's centre and size, from the top left of its own section
      let dot = { x: 0, y: 0, w: 1, h: 1 };
      let landed = 0;
      let vh = 1; // 100svh in px

      const measure = () => {
        vh = safe.offsetHeight || 1;
        if (land) {
          land.style.transform = "none";
          const d = land.getBoundingClientRect();
          const s = land.closest("section")!.getBoundingClientRect();
          dot = { x: d.left - s.left + d.width / 2, y: d.top - s.top + d.height / 2, w: d.width || 1, h: d.height || 1 };
        }
        world.style.transform = "none";
        shot = screenshot(); // another element after a language change
        const st = stage.getBoundingClientRect();
        const r = shot.getBoundingClientRect();
        W = st.width;
        H = st.height;
        dpr = Math.min(window.devicePixelRatio || 1, quality.low ? 1 : 2);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        k = r.width / NAT.w;
        imgL = r.left - st.left;
        imgT = r.top - st.top;
        T = { x: imgL + (TARGET.x + 0.5) * k, y: imgT + (TARGET.y + 0.5) * k };
        const lr = (world.querySelector("[data-lap]") ?? shot).getBoundingClientRect();
        lap = { l: lr.left - st.left, t: lr.top - st.top, r: lr.right - st.left, b: lr.bottom - st.top };
        const rr = readout.getBoundingClientRect();
        spot = { x: rr.left - st.left + 6, y: rr.top - st.top + 8 };
        // end with the target pixel about 1.6× the larger side of the screen
        sEnd = (1.6 * Math.max(W, H)) / k;
        render();
        touchDown(landed);
      };

      // l: 0 the pixel fills the screen, 1 it is the full stop and Contact has arrived
      const touchDown = (l: number) => {
        landed = l;
        if (!land || reduce) return;
        const on = l > 0;
        cam.style.visibility = on ? "hidden" : "";
        safe.style.opacity = String(1 - clamp(l / 0.2));
        fin.style.translate = `0 ${-clamp(l / 0.2) * 28}px`;
        // it touches down a little early, then rides in with the heading
        const q = ease01(clamp(l / 0.88));
        if (!on || q >= 1) {
          land.style.transform = "none";
          land.style.backgroundColor = "";
          return;
        }
        // sizes on a log scale, like the zoom in; it starts well past the edges of the screen
        const size = (from: number, to: number) => Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * q);
        const y = dot.y + (1 - l) * vh; // where the full stop is on screen by itself
        const dx = (W / 2 - dot.x) * (1 - q);
        const dy = (H / 2 - y) * (1 - q);
        land.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${size(W * 1.7, dot.w) / dot.w}, ${size(H * 1.7, dot.h) / dot.h})`;
        // ice on the way down, the theme's signal colour by the time it is type
        land.style.backgroundColor = gsap.utils.interpolate(ICE, `rgb(${tokenChannels("--color-accent", ICE)})`, clamp((q - 0.5) / 0.5));
      };

      const render = () => {
        if (!W) return;
        const { p } = state;
        // zoom on a log scale, so every stretch of scroll feels like the same speed
        const q = clamp((p - 0.05) / 0.85);
        const z = q * q * (3 - 2 * q);
        const s = Math.exp(Math.log(sEnd) * z);
        // the target drifts to the centre of the screen over the first part of the zoom
        const m = gsap.parseEase("power2.inOut")(clamp(q / 0.32));
        const cx = T.x + (W / 2 - T.x) * m;
        const cy = T.y + (H / 2 - T.y) * m;
        const tx = cx - T.x * s;
        const ty = cy - T.y * s;
        const c = k * s; // screen px per image px

        // the canvas takes the screen over early, then the screenshot under it goes; the laptop
        // stays until the screen covers the whole view
        const canvasOn = jpg && png ? clamp((s - 1.5) / 0.5) : 0;
        const ox = tx + imgL * s;
        const oy = ty + imgT * s;
        const covers = canvasOn >= 1 && ox <= 0 && oy <= 0 && ox + NAT.w * c >= W && oy + NAT.h * c >= H;
        world.style.visibility = covers ? "hidden" : ""; // "", never "visible": the whole camera may be hidden
        if (!covers) world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
        shot.style.visibility = canvasOn >= 1 ? "hidden" : "";
        canvas.style.opacity = String(canvasOn);
        if (canvasOn > 0) draw(ox, oy, c);

        caps.forEach((cap, i) => {
          const o = window01(p, CAPS[i].at[0], CAPS[i].at[1]);
          cap.style.opacity = String(o);
          cap.style.transform = `translateY(${(1 - o) * 14}px)`;
        });
        const f = clamp((p - 0.9) / 0.05);
        fin.style.opacity = String(f);
        fin.style.transform = `translateY(${(1 - f) * 24}px)`;
        // the readout reads on whatever is under it: the page (theme type), the dark laptop and its
        // screen (ivory in either theme), then the ice pixel (ink)
        const onLaptop = spot.x >= tx + lap.l * s && spot.x <= tx + lap.r * s && spot.y >= ty + lap.t * s && spot.y <= ty + lap.b * s;
        readout.style.color = c > Math.max(W, H) * 0.45 ? "#0d0c0a" : onLaptop || canvasOn > 0 ? "#f5f1ea" : "var(--color-ivory)";
        zoomOut.textContent = `×${s < 10 ? s.toFixed(1) : Math.round(s).toLocaleString("en")}`;
        pxOut.style.opacity = String(clamp((c - 30) / 40) * (1 - f));
      };

      const draw = (ox: number, oy: number, c: number) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, W, H);
        // only inside the laptop's screen: around it the real laptop shows
        ctx.save();
        ctx.beginPath();
        ctx.rect(ox, oy, NAT.w * c, NAT.h * c);
        ctx.clip();
        ctx.fillStyle = BEZEL;
        ctx.fillRect(0, 0, W, H);
        ctx.imageSmoothingQuality = "high";
        // image pixels on screen
        const u0 = Math.max(0, Math.floor(-ox / c));
        const u1 = Math.min(NAT.w, Math.ceil((W - ox) / c));
        const v0 = Math.max(0, Math.floor(-oy / c));
        const v1 = Math.min(NAT.h, Math.ceil((H - oy) / c));
        if (u1 <= u0 || v1 <= v0) return ctx.restore();
        const blit = (img: HTMLImageElement, a0: number, b0: number, a1: number, b1: number, sx: number, sy: number) =>
          ctx.drawImage(img, a0 - sx, b0 - sy, a1 - a0, b1 - b0, ox + a0 * c, oy + b0 * c, (a1 - a0) * c, (b1 - b0) * c);

        // smooth while the pixels are still small, then hard-edged
        const hard = clamp((c - 1.6) / 2.4);
        if (hard < 1) {
          ctx.imageSmoothingEnabled = true;
          blit(jpg!, u0, v0, u1, v1, 0, 0);
        }
        if (hard > 0) {
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = hard;
          blit(jpg!, u0, v0, u1, v1, 0, 0);
          const a0 = Math.max(u0, CROP.x);
          const a1 = Math.min(u1, CROP.x + CROP.w);
          const b0 = Math.max(v0, CROP.y);
          const b1 = Math.min(v1, CROP.y + CROP.h);
          if (a1 > a0 && b1 > b0) blit(png!, a0, b0, a1, b1, CROP.x, CROP.y);
          ctx.globalAlpha = 1;
        }

        // the RGB bars inside each pixel: they come up midway down, then merge back into the
        // pixel's colour as it fills the screen
        const big = Math.max(W, H);
        const sa = clamp((c - 40) / 100) * (1 - clamp((c - big * 0.3) / (big * 0.45)));
        if (sa > 0) {
          pattern.setTransform(new DOMMatrix([c / 12, 0, 0, c / 12, ox, oy]));
          ctx.globalCompositeOperation = "multiply";
          ctx.globalAlpha = sa;
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = 1;
        }

        // the dark grid between pixels
        const ga = clamp((c - 5) / 10);
        if (ga > 0) {
          const g = Math.max(1, c * 0.07);
          ctx.fillStyle = `rgba(4,4,5,${0.92 * ga})`;
          for (let u = u0; u <= u1; u++) ctx.fillRect(ox + u * c - g / 2, 0, g, H);
          for (let v = v0; v <= v1; v++) ctx.fillRect(0, oy + v * c - g / 2, W, g);
        }
        ctx.restore();
      };

      // the screen's box is laid out before its image loads, so this can run right away
      measure();
      ScrollTrigger.addEventListener("refresh", measure);

      if (reduce) {
        // no flight: a single still from deep in the zoom
        state.p = 0.62;
        render();
        return () => {
          near.disconnect();
          offLang();
          ScrollTrigger.removeEventListener("refresh", measure);
        };
      }

      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${FLIGHT * safe.offsetHeight}`, scrub: 0.6, invalidateOnRefresh: true },
      });
      const onLand = (self: ScrollTrigger) => touchDown(self.progress);
      ScrollTrigger.create({
        trigger: el,
        start: () => `top+=${(FLIGHT + REST) * safe.offsetHeight} top`,
        end: () => `+=${safe.offsetHeight}`,
        invalidateOnRefresh: true,
        onUpdate: onLand,
        onRefresh: onLand,
      });

      const offQuality = onQuality(measure);
      const offTheme = onTheme(() => touchDown(landed));

      return () => {
        near.disconnect();
        offQuality();
        offTheme();
        offLang();
        if (land) land.style.cssText = "";
        ScrollTrigger.removeEventListener("refresh", measure);
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="dive-title"
      // above Contact, which slides in under it; nothing in here is for clicking
      className="pointer-events-none relative z-20 h-[calc(450svh+100lvh)] motion-reduce:h-[100svh]"
      data-signal="0.94"
      data-signal-at="0.05"
      data-signal-spread="12"
    >
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[100lvh] h-px motion-reduce:bottom-0" data-signal="0.94" data-signal-at="1" data-signal-spread="12" />
      <div data-stage="" className="sticky top-0 h-[100lvh] overflow-hidden motion-reduce:h-[100svh]">
        <div data-cam="">
          <div data-world="" className="absolute inset-0 origin-top-left">
            <div className="absolute inset-0 flex items-center justify-center">
              <div data-lap="" className="w-[min(90vw,120svh)] md:w-[min(66vw,118svh)]">
                <LaptopMock
                  screens={[{ src: asset(`/work/${FILE[lang]}.webp`), url: host, bar: "#0d0c0a", tone: "dark", alt: dive.alt }]}
                />
              </div>
            </div>
          </div>
          <canvas data-px="" aria-hidden="true" className="absolute inset-0 h-full w-full" style={{ opacity: 0 }} />
        </div>

        {/* the words, inside the part of the screen a phone's toolbars never cover */}
        <div data-safe="" className="absolute inset-x-0 top-0 h-[100svh]">
          {/* readout, top left: how far in we are, and the pixel we land on */}
          <div
            aria-hidden="true"
            data-readout=""
            className="type-mono pointer-events-none absolute left-[var(--gutter)] top-[calc(var(--nav-h)+1rem)] flex flex-col gap-1 text-ivory transition-colors duration-500"
          >
            <span data-zoom="">×1.0</span>
            <span data-pxinfo="" style={{ opacity: 0 }}>
              px {TARGET.x}, {TARGET.y} · #8FB8FF
            </span>
          </div>

          {/* captions, bottom left */}
          <div className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-[clamp(1.5rem,7svh,4.5rem)]">
            {CAPS.map((_, i) => (
              <p
                key={i}
                data-cap=""
                className="type-lead absolute bottom-0 left-0 max-w-[24ch] rounded-[12px] bg-ink/85 px-4 py-3 text-ivory backdrop-blur-sm"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                {dive.caps[i]}
              </p>
            ))}
          </div>

          {/* the last frame: one ice pixel, full screen */}
          {/* always on the ice pixel, so it keeps the dark theme's ink on the light one too */}
          <div data-final="" data-tone="dark" className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-[clamp(2rem,10svh,6rem)] text-ink" style={{ opacity: 0 }}>
            <h2 id="dive-title" className="type-display max-w-[12ch]">
              {dive.title}
            </h2>
            <p className="type-lead mt-5 max-w-[30ch] text-ink/75">{dive.line}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
